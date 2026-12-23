const onGameMessage = (
	typeof importScripts === 'function' ? (importScripts('port.js'), self) : require('./port')
).port;
const navigate =
	typeof importScripts === 'function'
		? (importScripts('fleet.js'), self.pilot)
		: require('./fleet');

// Both spawn headings are diagonal. Turn 45 degrees toward a side lane,
// then alternate straight legs and quarter turns. Each turn lasts 300 ms.
let remaining = 45;
let leg = 0;
onGameMessage(
	navigate(({ ownShip }) => {
		if (!remaining && (ownShip.blockedSector || leg >= 6)) {
			remaining = -90;
			leg = 0;
		}
		if (remaining) {
			const rudder = remaining > 0 ? 2 : -3;
			const speed = Math.min(6, Math.round(Math.abs(remaining) / (4.375 * Math.abs(rudder))));
			remaining -= speed * rudder * 4.375;
			if (Math.abs(remaining) < 7) remaining = 0;
			return { speed, rudder };
		}
		leg++;
		return { speed: 6, rudder: 0 };
	})
);
