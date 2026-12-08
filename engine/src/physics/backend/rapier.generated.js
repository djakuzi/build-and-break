import RAPIER from '@dimforge/rapier3d-compat';
export async function prepareRuntime() {
    await RAPIER.init();
}
export function createWorld(velocity) {
    if (!Number.isFinite(velocity))
        throw Error('Invalid velocity');
    const world = new RAPIER.World({ x: 0, y: 0, z: 0 });
    try {
        world.timestep = 1 / 60;
        const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic()
            .setLinvel(velocity, 0, 0)
            .setLinearDamping(0)
            .setAngularDamping(0)
            .setCanSleep(false));
        world.createCollider(RAPIER.ColliderDesc.ball(0.5).setDensity(1), body);
        let disposed = false;
        function live() {
            if (disposed)
                throw Error('Disposed world');
        }
        return Object.freeze({
            step() {
                live();
                world.step();
            },
            position() {
                live();
                return body.translation().x;
            },
            dispose() {
                if (disposed)
                    return;
                disposed = true;
                world.free();
            },
        });
    }
    catch (error) {
        world.free();
        throw error;
    }
}
