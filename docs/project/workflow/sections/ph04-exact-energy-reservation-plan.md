# PH04.6G — Exact arithmetic for conditional energy reservation

**Status:** PREPARED / NOT_RUN. Baseline bdd88d547966a17bb8cf5df5462f2426f76fd833. Owners Game Energy/Machines, Engine Physics evidence consumer. [6F review](ph04-solver-alternatives-review.md), [6D evidence](ph04-powered-coupling-precision-plan.md), [Energy ARCH-ENER13–17](../../../stages/06-architecture/19-energy-architecture.md), [Machines](../../../stages/06-architecture/18-machines-and-mechanical-systems.md), [roadmap PHY-A10](../../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md). Exact write leaves this document and game/tests/qualification/ph04ExactEnergyReservation.mjs; temporary existing hosted-verification workflow only. Pure arithmetic test, no solver imports, no production dependency or contract change.

## Conditional bound and exact representation

Assume independently justified finite nonnegative upper bounds J on impulse magnitude, R on absolute initial relative rate, H on inverse effective mass. For ideal fixed-pose ramp r(s)=r0+Hactual*s, absolute work <= J*(R+H*J). This is conditional; native input conversion, actual parameter bounds, coupling/pose effects and solver residuals remain unproved. Do not treat computed reserve as actual consumption. No epsilon authorizes overspend.

Admit binary64 J in [0,1], R in [0,8], H in [0,16]; reject non-number, NaN, infinity, negatives and out-of-range. These are experimental arithmetic limits, not gameplay caps. Decode binary64 bits to exact nonnegative integer a representing x=a/2^1074 (including subnormals and both zeros). For exponent field e>0, a=(2^52+fraction)*2^(e-1); for e=0, a=fraction. With D=2^1074 and decoded j,r,h, ceil(10^9*(j*r*D+h*j*j)/D^3) yields exact minimal integer-nJ upper reserve for represented inputs. BigInt intermediates avoid overflow, final quantities bounded 0..2^53-1 nJ. This proves arithmetic relative to supplied upper bounds, not that those bounds enclose actual physics. A decimal value rounded down before submission is not automatically an upper bound. No conversion loss or residual silently assigned to heat.

Fixture source grant arithmetic uses BigInt nJ, exact efficiency 3/4, aux fixed1,000,000 nJ. Mechanical cap=floor(3*(grant-aux)/4), with grant>=aux. Per-tick reservations must fit cap exactly, no reallocation, and total grants fit source. Scoped immutable tokens, exact identity/device/tick/next index; rejection consumes a scheduled slot only for valid insufficient budget, invalid scope mutates nothing. Fixture settlement accepts externally supplied exact integer modeled positive work <= reserved; debit=aux+ceil(4*work/3), conversion/rounding difference reported explicitly as rational terms (not physical heat); unused grant released after settlement, no negative work credit. Exact source conservation. No production settlement semantics claimed; fractional electrical rounding policy still needs review. Reject over-reserve, over-settlement and duplicate settlement before source mutation; no artificial native rollback.

## Frozen independent tests

- Exact dyadic grid: J=a/2^20 for a in [0,1,7,8192,524288,1048576], R=b/2^10 for b in [0,1,1024,4096,8192], H=c/2^10 for c in [0,1,1024,6144,16384]; 150 cases. Independent integer oracle numerator 10^9*(a*b*2^20+c*a*a), denominator 2^50; assert minimal ceiling by cross multiplication.
- Binary64 edges: zero, negative zero, minimum subnormal, minimum normal, adjacent-to-one and decimal fixtures; independent reference via repeated exact doubling until integer then rational cross multiplication, no bit decoder reuse. Include 256 deterministic generated bounded triples (LCG seed 0x6a09e667, uint32 Math.imul), decimal cases and subnormals; verify conservative minimal integer and monotonicity on increasing any nonnegative bound. Observe, not require, discrepancies with naive Number ceil. 
- 12 invalid bound inputs (four for each parameter: NaN, Infinity, negative, just beyond max), plus nonnumber rejection each field. Exact grant cap/settlement at zero, 1 nJ boundaries and maximum safe integer; 3 devices, N=1/2/4, exact/one-below/one-above reserve, no same-tick reuse, stale/forged/wrong-device/wrong-tick/duplicate scopes, source oversubscription, invalid integer inputs and over-settlement; independent integer arithmetic checks and exact source conservation. Fixture negative work never offsets positive debit. Freeze named checks and retain actual failures.
- Run Node24.23.0 and actual Chromium through existing temporary hosted tooling (pure JS, no native world allocation); same ordered check names/results, no browser errors/external. Existing package/lock unchanged; no Jolt install. This is separate from native regression; no full32 gates claimed. PHY-A10/11 and Q02 remain open even if arithmetic passes.

Next: actual results, explicit numerical limitations and native parameter-bound review. Fallback dependency lease remains separately gated.


## Actual exact arithmetic qualification — scoped PASS

Exact source 3d136944e97de84da0c39759cceff9625f71f4ef, temporary workflow a1e6c37b8e5b4cba7e872e5da26d6273e06b47e4, [CI 48187218051](https://github.com/djakuzi/build-and-break/actions/runs/48187218051), job147905373201. Actual F10_GATE exact-energy-reservation 0, disposition PH04_6G_CONDITIONAL_EXACT_ARITHMETIC_ONLY PASS. Exact dependency regeneration/install and artifact verification passed; unchanged Rapier0.21.0 Apache-2.0, lock SHA256 efa09cbb876ddc97635712cc82ec48b9a22ee3b2ba58f64b04e8436a0516485d, WASM SHA256 17cfa80eebd8de0291b948496dbffba724b98b489687f8272ca236a7bbf1dd4b. No solver imported by this runner. Node and Chromium159.0.8154.6 each1052/1052 named checks PASS, identical ordered names and observations, failures=[], browser errors/external=[]. No hosted format projection emitted; not a full repository formatting or regression gate.

| Evidence per environment | Actual |
| --- | ---: |
| Exact dyadic grid | 150 |
| Deterministic generated triples | 256 |
| Binary64 edge triples | 15 |
| Three-device ledger scenarios | 9 |
| Naive Number ceil below exact reserve | 8 of 421 |
| Naive Number ceil above exact reserve | 0 of 421 |
| Maximum observed naive shortfall (nJ) | 1 |

Every admitted arithmetic triple satisfies the independent minimal integer ceiling check and monotonicity check; invalid bounds and grants, maximum-safe-integer cap, auxiliary-only budget, overcommit, invalid identity/device/tick/index, repeat reservation, over-settlement and closed-scope controls pass. Exact settlement conservation holds in the modeled integer ledger; negative work does not reduce debit. Conversion thirds and electrical rounding thirds explicitly reconcile the arithmetic debit. These are fixture results, not approved gameplay rounding/loss rules, route allocation or actual native work evidence. No P4–P7 production integration.

For admitted represented binary64 x, the decode formula is exact (including subnormal values and signed zero). With D=2^1074, integer numerator n=10^9*(j*r*D+h*j*j), denominator d=D^3>0, integer division of (n+d-1)/d gives q satisfying q*d>=n and, for q>0, (q-1)*d<n. This establishes minimal conservative rounding of the exact mathematical expression for supplied nonnegative bounds. Monotonicity follows from nonnegative coefficients. It does NOT prove that input bounds enclose native physical parameters. In particular, rounded-down decimal inputs, native f32 impulse conversion, inverse inertia/axis variation, rate readback errors and reaction/solver residual remain separate obligations; no empirical error ceiling can substitute for independently justified pre-effect bounds. Eight observed Number shortfalls demonstrate a concrete failure mechanism in naive arithmetic, not its worst possible error outside these cases.

## Next boundary

PH04.6G arithmetic PASS; PHY-A10 PARTIAL/BLOCKED, PHY-A11 PARTIAL/BLOCKED, Q02/Q03/M02 OPEN. PH04.6H should review independently defensible parameter enclosure (binary64-to-f32 outward interval, per-body rate bounds and effective inverse mass/inertia, actual public native input/readback limitations), separating formal arithmetic from unverified native execution. If native mapping cannot be justified, preserve blocker rather than treating exact arithmetic as a physical authorization. No production cap, BigInt API, fractional loss rule or solver switch approved. Jolt fallback dependency lease remains separately gated. No production/dependency/main change.
