const onGameMessage = (
	typeof importScripts === 'function' ? (importScripts('port.js'), self) : require('./port')
).port;
const navigate =
	typeof importScripts === 'function'
		? (importScripts('fleet.js'), self.pilot)
		: require('./fleet');

onGameMessage(
	navigate(({ ownShip, target, bearing, bow, steer }) => {
		// Aim the pursuit at a point 15 range units behind the enemy stern.
		const offset = Math.atan2(-15 * Math.sin(bow), target.range + 15 * Math.cos(bow));
		const rudder = ownShip.blockedSector ? 3 : steer(bearing + (offset * 6) / Math.PI);
		const following = target.range < 28 && Math.cos(bow) < -0.7 && !ownShip.blockedSector;
		return { speed: following ? Math.max(2, target.speed) : 6, rudder };
	})
);
