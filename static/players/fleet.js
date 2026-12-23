// Bearings and steering errors are measured in 30-degree clock sectors.
const sector = Math.PI / 6;
const wrap = angle => (((angle % 12) + 18) % 12) - 6;
const steer = error => Math.max(-3, Math.min(3, Math.round(wrap(error))));

function pilot(maneuver) {
	return ({ ownShip, targets: [target] }) => {
		if (!target) return { speed: 0, rudder: 0, fireSector: 0 };
		const bearing = wrap(target.bearingSector);
		const bow = target.bowSector * sector;
		const {
			speed,
			rudder,
			reach = 100,
		} = maneuver({ ownShip, target, bearing, bow, steer, wrap });
		// Estimate lateral travel at 350 px/s against a 600 px/s cannonball.
		// Compensate for our translation and rotation by the middle shot (100 ms).
		const lead = Math.asin((((target.speed / 6) * 350) / 600) * Math.sin(bow));
		const drift =
			((speed / 6) * 35 * Math.sin(bearing * sector)) / Math.max(80, target.range * 5);
		const aim = bearing + (0.7 * lead + drift) / sector - (((rudder * speed) / 6) * 8.75) / 30;
		const fireSector = target.range <= reach ? (Math.round(aim) + 12) % 12 || 12 : 0;
		return { speed, rudder, fireSector };
	};
}

if (typeof importScripts === 'function') self.pilot = pilot;
else module.exports = pilot;
