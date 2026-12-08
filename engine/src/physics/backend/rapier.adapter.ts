import RAPIER from '@dimforge/rapier3d-compat';

// Bounded private PH01 world-lifetime fixture, not the public Physics API.
export interface iBodyRef {
  readonly kind: 'body';
}

export interface iColliderRef {
  readonly kind: 'collider';
}

export interface iOwnedWorld {
  status(): 'ready' | 'faulted' | 'disposed';
  createBody(kind: 'fixed' | 'dynamic', x: number, velocity: number): iBodyRef;
  attachBall(body: iBodyRef, radius: number): iColliderRef;
  removeBody(body: iBodyRef): void;
  removeCollider(collider: iColliderRef): void;
  position(body: iBodyRef): number;
  counts(): { readonly bodies: number; readonly colliders: number };
  step(): void;
  dispose(): void;
}

export interface iQualificationWorld {
  step(): void;
  position(): number;
  dispose(): void;
}

let readiness: 'uninitialized' | 'pending' | 'ready' | 'failed' = 'uninitialized';
let preparation: Promise<void> | undefined;

export function getRuntimeStatus(): 'uninitialized' | 'pending' | 'ready' | 'failed' {
  return readiness;
}

export function prepareRuntime(): Promise<void> {
  if (preparation) return preparation;
  readiness = 'pending';
  preparation = Promise.resolve()
    .then(() => RAPIER.init())
    .then(
      () => {
        readiness = 'ready';
      },
      () => {
        // Terminal in this execution context. No implicit retry.
        readiness = 'failed';
        throw Error('Physics runtime initialization failed');
      },
    );
  return preparation;
}

export function createOwnedWorld(): iOwnedWorld {
  if (readiness !== 'ready') throw Error('Physics runtime not ready');
  const world = new RAPIER.World({ x: 0, y: 0, z: 0 });
  try {
    world.timestep = 1 / 60;
    let state: 'ready' | 'faulted' | 'disposed' = 'ready';
    const bodies = new Map<
      iBodyRef,
      { native: RAPIER.RigidBody; handle: number; dynamic: boolean }
    >();
    const colliders = new Map<
      iColliderRef,
      { native: RAPIER.Collider; handle: number; body: iBodyRef }
    >();
    const reverseBodies = new Map<number, iBodyRef>();
    const reverseColliders = new Map<number, iColliderRef>();

    function live(): void {
      if (state !== 'ready') throw Error('Physics world not ready');
    }

    function bodyEntry(ref: iBodyRef) {
      live();
      const entry = bodies.get(ref);
      if (!entry) throw Error('Invalid body reference');
      return entry;
    }

    function colliderEntry(ref: iColliderRef) {
      live();
      const entry = colliders.get(ref);
      if (!entry) throw Error('Invalid collider reference');
      return entry;
    }

    function checked<T>(operation: () => T): T {
      try {
        return operation();
      } catch {
        state = 'faulted';
        throw Error('Physics world integrity fault');
      }
    }

    function verifyCounts(): void {
      if (
        world.bodies.len() !== bodies.size ||
        world.colliders.len() !== colliders.size ||
        reverseBodies.size !== bodies.size ||
        reverseColliders.size !== colliders.size
      ) {
        throw Error('Native registry count mismatch');
      }
    }

    function validCoordinate(value: number): boolean {
      return Number.isFinite(value) && value >= -1000000 && value <= 1000000;
    }

    return Object.freeze({
      status(): 'ready' | 'faulted' | 'disposed' {
        return state;
      },
      createBody(kind: 'fixed' | 'dynamic', x: number, velocity: number): iBodyRef {
        live();
        if (
          (kind !== 'fixed' && kind !== 'dynamic') ||
          !validCoordinate(x) ||
          !validCoordinate(velocity) ||
          (kind === 'fixed' && velocity !== 0)
        ) {
          throw Error('Invalid body descriptor');
        }
        return checked(() => {
          const desc = (
            kind === 'fixed' ? RAPIER.RigidBodyDesc.fixed() : RAPIER.RigidBodyDesc.dynamic()
          ).setTranslation(x, 0, 0);
          if (kind === 'dynamic') {
            desc
              .setLinvel(velocity, 0, 0)
              .setLinearDamping(0)
              .setAngularDamping(0)
              .setCanSleep(false);
          }
          const native = world.createRigidBody(desc);
          const handle = native.handle;
          if (!Number.isFinite(handle) || reverseBodies.has(handle))
            throw Error('Invalid body handle');
          const ref: iBodyRef = Object.freeze({ kind: 'body' });
          bodies.set(ref, { native, handle, dynamic: kind === 'dynamic' });
          reverseBodies.set(handle, ref);
          verifyCounts();
          return ref;
        });
      },
      attachBall(body: iBodyRef, radius: number): iColliderRef {
        const owner = bodyEntry(body);
        if (!Number.isFinite(radius) || radius < 0.001 || radius > 1000)
          throw Error('Invalid collider radius');
        return checked(() => {
          const native = world.createCollider(
            RAPIER.ColliderDesc.ball(radius).setDensity(1),
            owner.native,
          );
          const handle = native.handle;
          if (!Number.isFinite(handle) || reverseColliders.has(handle))
            throw Error('Invalid collider handle');
          const ref: iColliderRef = Object.freeze({ kind: 'collider' });
          colliders.set(ref, { native, handle, body });
          reverseColliders.set(handle, ref);
          verifyCounts();
          return ref;
        });
      },
      removeBody(body: iBodyRef): void {
        const entry = bodyEntry(body);
        return checked(() => {
          world.removeRigidBody(entry.native);
          for (const [ref, child] of colliders) {
            if (child.body === body) {
              colliders.delete(ref);
              reverseColliders.delete(child.handle);
            }
          }
          bodies.delete(body);
          reverseBodies.delete(entry.handle);
          verifyCounts();
        });
      },
      removeCollider(collider: iColliderRef): void {
        const entry = colliderEntry(collider);
        return checked(() => {
          world.removeCollider(entry.native, true);
          colliders.delete(collider);
          reverseColliders.delete(entry.handle);
          verifyCounts();
        });
      },
      position(body: iBodyRef): number {
        const entry = bodyEntry(body);
        return checked(() => {
          const value = entry.native.translation();
          if (!Number.isFinite(value.x) || !Number.isFinite(value.y) || !Number.isFinite(value.z))
            throw Error('Nonfinite native position');
          return value.x;
        });
      },
      counts(): { readonly bodies: number; readonly colliders: number } {
        live();
        return checked(() => {
          verifyCounts();
          return Object.freeze({ bodies: bodies.size, colliders: colliders.size });
        });
      },
      step(): void {
        live();
        // This fixture only steps dynamic bodies with a collider contribution.
        for (const [ref, entry] of bodies) {
          if (entry.dynamic && ![...colliders.values()].some((child) => child.body === ref))
            throw Error('Dynamic fixture body has no collider');
        }
        checked(() => {
          world.step();
          verifyCounts();
        });
      },
      dispose(): void {
        if (state === 'disposed') return;
        // Never repeat an uncertain native free.
        state = 'disposed';
        try {
          world.free();
        } catch {
          throw Error('Physics world disposal failed');
        } finally {
          bodies.clear();
          colliders.clear();
          reverseBodies.clear();
          reverseColliders.clear();
        }
      },
    });
  } catch {
    // All resources belong to this world; no separately freed borrowed wrappers.
    try {
      world.free();
    } catch {
      throw Error('Physics world acquisition and cleanup failed');
    }
    throw Error('Physics world acquisition failed');
  }
}

export function createWorld(velocity: number): iQualificationWorld {
  const owned = createOwnedWorld();
  try {
    const body = owned.createBody('dynamic', 0, velocity);
    owned.attachBall(body, 0.5);
    return Object.freeze({
      step(): void {
        owned.step();
      },
      position(): number {
        return owned.position(body);
      },
      dispose(): void {
        owned.dispose();
      },
    });
  } catch {
    owned.dispose();
    throw Error('Qualification world acquisition failed');
  }
}
