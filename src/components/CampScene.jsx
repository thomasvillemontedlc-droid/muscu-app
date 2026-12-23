import { LOOT, RARITIES } from '../domain/camp.js'

// Le camp dessiné en trois quarts : une
// île, un bâtiment par domaine qui grandit avec son niveau, et les objets
// trouvés dans les coffres. Purement visuel, voir domain/camp.js.
const project = (gx, gy) => [180 + (gx - gy) * 14.2, 134 + (gx + gy) * 12.5]
const points = (list) => list.map((p) => p.join(',')).join(' ')

const SPOTS = { push: [-2.7, -0.7], pull: [-0.7, -2.7], legs: [2.4, -1.6], core: [-1.6, 2.4], sleep: [0.4, 0.4], food: [2.6, 2.2] }
const LOOT_SPOTS = [
  [1.2, 3.6], [3.6, 0.4], [-3.4, 1], [1, -3.6], [-3.6, -3.4], [3.8, 3.8],
  [-0.2, 3.9], [3.9, -3.2], [-3.4, 3.6], [1.6, 1.6], [-1.2, -1], [1.2, -1.2],
]

function darken(hex, amount) {
  const n = parseInt(hex.slice(1), 16)
  const part = (v) => Math.round(v * (1 - amount)).toString(16).padStart(2, '0')
  return `#${part(n >> 16)}${part((n >> 8) & 255)}${part(n & 255)}`
}

function Building({ building, onSelect }) {
  const [gx, gy] = SPOTS[building.id]
  const s = Math.min(0.95, 0.62 + building.level * 0.05)
  const [west, south, east] = [project(gx - s, gy + s), project(gx + s, gy + s), project(gx + s, gy - s)]
  const north = project(gx - s, gy - s)
  const [x, y] = project(gx, gy)
  const height = 14 + Math.min(building.level, 10) * 5
  const roof = 14 + Math.min(building.level, 10)
  const up = ([px, py]) => [px, py - height]
  const top = [x, y - height - roof]
  const label = building.level ? `${building.name}, niveau ${building.level}` : `${building.name}, à construire`

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      className="camp-scene__building"
      onClick={() => onSelect(building.id)}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect(building.id)}
    >
      {building.level === 0 ? (
        <>
          <polygon points={points([north, east, south, west])} fill="#c9a26a" stroke="#fff" strokeOpacity="0.6" strokeDasharray="4 3" strokeWidth="2" />
          <text x={x} y={y + 6} textAnchor="middle" fontSize="18" fontWeight="800" fill={darken(building.color, 0.35)}>+</text>
        </>
      ) : (
        <>
          <polygon points={points([west, south, up(south), up(west)])} fill="#e3d6bb" />
          <polygon points={points([south, east, up(east), up(south)])} fill="#b9ab8e" />
          <polygon points={points([up(west), up(south), top])} fill={building.color} />
          <polygon points={points([up(south), up(east), top])} fill={darken(building.color, 0.3)} />
          <circle cx={west[0]} cy={west[1] - height} r="10" fill="#0a0a0b" stroke="#fff" strokeWidth="2" />
          <text x={west[0]} y={west[1] - height + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">{building.level}</text>
        </>
      )}
      {building.ready && (
        <g className="camp-scene__ready">
          <circle cx={x} cy={(building.level ? top[1] : y - 14) - 12} r="12" fill="#c6ff3d" stroke="#0a0a0b" strokeWidth="2" />
          <text x={x} y={(building.level ? top[1] : y - 14) - 7} textAnchor="middle" fontSize="13">🔨</text>
        </g>
      )}
    </g>
  )
}

export function CampScene({ buildings, found, onSelect }) {
  const edge = 4.7
  const [north, east, south, west] = [project(-edge, -edge), project(edge, -edge), project(edge, edge), project(-edge, edge)]
  const drop = ([px, py]) => [px, py + 18]
  const items = [
    ...buildings.map((b) => ({ depth: SPOTS[b.id][0] + SPOTS[b.id][1], key: b.id, node: <Building building={b} onSelect={onSelect} /> })),
    ...found.map((id) => {
      const index = LOOT.findIndex((l) => l.id === id)
      const spot = LOOT_SPOTS[index]
      const [x, y] = project(...spot)
      return {
        depth: spot[0] + spot[1],
        key: id,
        node: (
          <g>
            <ellipse cx={x} cy={y + 2} rx="10" ry="4" fill={RARITIES[LOOT[index].rarity].color} opacity="0.7" />
            <text x={x} y={y} textAnchor="middle" fontSize="18">{LOOT[index].icon}</text>
          </g>
        ),
      }
    }),
  ].sort((a, b) => a.depth - b.depth)

  return (
    <svg className="camp-scene" viewBox="42 -12 276 292" role="group" aria-label="Ton camp">
      <polygon points={points([west, south, drop(south), drop(west)])} fill="#b0773f" />
      <polygon points={points([south, east, drop(east), drop(south)])} fill="#8a5a2c" />
      <polygon points={points([north, east, south, west])} fill="#6fbf45" />
      {items.map((item) => (
        <g key={item.key}>{item.node}</g>
      ))}
    </svg>
  )
}
