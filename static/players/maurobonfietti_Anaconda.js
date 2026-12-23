const onGameMessage = (
	typeof importScripts === 'function' ? (importScripts('port.js'), self) : require('./port')
).port;
const navigate =
	typeof importScripts === 'function'
		? (importScripts('fleet.js'), self.pilot)
		: require('./fleet');

let radius = 70;
let side = 0;
onGameMessage(
	navigate(({ ownShip, target, bearing, steer }) => {
		if (!side) side = Math.sign(bearing) || 1;
		if (target.range <= radius + 10) radius = Math.max(24, radius - 1);
		// Keep the target abeam, angling inward when outside the shrinking orbit.
		const desired = side * Math.max(0, Math.min(5, 3 + (radius - target.range) / 12));
		const turn = (side * 46) / radius;
		return {
			speed: 6,
			rudder: ownShip.blockedSector ? 3 * side : steer(bearing - desired + turn),
		};
	})
);
