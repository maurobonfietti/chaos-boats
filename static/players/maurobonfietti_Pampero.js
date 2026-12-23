const onGameMessage = (
	typeof importScripts === 'function' ? (importScripts('port.js'), self) : require('./port')
).port;

const sector = Math.PI / 6;

onGameMessage(({ ownShip, targets: [target] }) => {
	if (!target) return { speed: 0, rudder: 0, fireSector: 0 };
	const { range, bearingSector, bowSector } = target;
	const bearing = bearingSector > 6 ? bearingSector - 12 : bearingSector;

	// Close the distance, then circle at full speed to evade direct shots.
	// Turn tighter at obstacles, always in the same direction to avoid oscillation.
	let rudder = range < 100 ? 2 : Math.max(-3, Math.min(3, bearing));
	if (ownShip.blockedSector) rudder = 3;

	// Lead the target and compensate for our motion during the burst.
	// Max ship speed is 350 px/s, cannonballs travel at 600 px/s.
	// By the middle shot (100 ms) we move 35 px and turn 8.75° per rudder step.
	const lead = Math.asin((target.speed / 6) * (350 / 600) * Math.sin(bowSector * sector));
	const drift = (35 * Math.sin(bearing * sector)) / Math.max(80, range * 5);
	// Use partial lead because opponents can turn before the shot arrives.
	const aim = bearing + (0.65 * lead + drift) / sector - rudder * (8.75 / 30);
	return { speed: 6, rudder, fireSector: (Math.round(aim) + 12) % 12 || 12 };
});
