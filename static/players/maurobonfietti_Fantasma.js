const onGameMessage = (
	typeof importScripts === 'function' ? (importScripts('port.js'), self) : require('./port')
).port;
const navigate =
	typeof importScripts === 'function'
		? (importScripts('fleet.js'), self.pilot)
		: require('./fleet');

let weave = 0;
let flank = 1;
onGameMessage(
	navigate(({ ownShip, target, bearing, steer }) => {
		if (++weave >= 5) {
			weave = 0;
			flank = Math.random() < 0.5 ? -1 : 1;
		}
		// Retreat inside 60%, approach outside 90%, otherwise strafe.
		const side = Math.sign(bearing) || 1;
		const desired = target.range < 60 ? 5 * side : target.range > 90 ? side : 3 * side + flank;
		return { speed: 6, rudder: ownShip.blockedSector ? -3 : steer(bearing - desired) };
	})
);
