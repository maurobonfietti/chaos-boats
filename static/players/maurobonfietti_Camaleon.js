const onGameMessage = (
	typeof importScripts === 'function' ? (importScripts('port.js'), self) : require('./port')
).port;
const navigate =
	typeof importScripts === 'function'
		? (importScripts('fleet.js'), self.pilot)
		: require('./fleet');

const history = [];
let mode = 0;
let margin = 0;
onGameMessage(
	navigate(({ ownShip, target, bearing, steer, wrap }) => {
		history.push(target.bowSector);
		// Reassess every 12 turns. Keep winning tactics, switch after losing
		// ground, and use the opponent's recent heading changes to break ties.
		if (history.length === 12) {
			const gain = ownShip.score - target.score - margin;
			const motion = history
				.slice(1)
				.reduce((sum, b, i) => sum + Math.abs(wrap(b - history[i])), 0);
			if (gain < 0) mode = (mode + 1) % 3;
			else if (!gain) mode = motion < 6 ? 1 : motion > 18 ? 2 : 0;
			margin = ownShip.score - target.score;
			history.length = 0;
		}
		const side = Math.sign(bearing) || 1;
		const evade = target.range < 100 ? 2 : steer(bearing);
		const pursue = steer(bearing - side);
		const strafe = steer(bearing - side * (target.range < 65 ? 4 : 2));
		return { speed: 6, rudder: ownShip.blockedSector ? 3 : [evade, pursue, strafe][mode] };
	})
);
