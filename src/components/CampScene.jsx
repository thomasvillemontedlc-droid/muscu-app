import { getStage, LOOT } from '../domain/camp.js'

// Le camp en images 3D (scripts/camp/render.py) : une île, un bâtiment par
// domaine qui change d'allure avec son niveau, et les objets des coffres.
// Même projection que le rendu : caméra en diagonale, inclinée de 40°.
const UNIT = 1200 / 13.8 // pixels par unité de la scène, dans ile.webp
const TILT = (40 * Math.PI) / 180
const project = (gx, gy) => [
  600 + (gx - gy) * Math.SQRT1_2 * UNIT,
  500 + (gx + gy) * Math.SQRT1_2 * Math.sin(TILT) * UNIT,
]

const SPOTS = { push: [-3, -0.8], pull: [-0.6, -3], legs: [2.9, -1.8], core: [-1.5, 2.8], sleep: [0.3, 0.2], food: [3, 2.6] }
const LOOT_SPOTS = [
  [0.6, 3.1], [3.6, 0.4], [-3.4, 1.7], [1, -3.6], [-3, -3], [4.1, 3.9],
  [-0.2, 3.9], [3.9, -3.2], [-3.1, 3.9], [1.9, 4], [-1.2, -1], [0.95, -1.2],
]

// Une image posée au sol. `size` et `aim` : cadrage du rendu (SPRITE ou LOOT,
// et hauteur visée par la caméra). `scale` : un peu plus petit que le rendu,
// pour que les bâtiments ne se cachent pas entre eux.
function Sprite({ name, spot, size, aim, scale = 1 }) {
  const [x, y] = project(...spot)
  const width = size * scale * UNIT
  return (
    <image
      href={`${import.meta.env.BASE_URL}camp/${name}.webp`}
      x={x - width / 2}
      y={y - aim * scale * Math.cos(TILT) * UNIT - width / 2}
      width={width}
      height={width}
    />
  )
}

function Building({ building, onSelect }) {
  const spot = SPOTS[building.id]
  const [x, y] = project(...spot)
  const label = building.level ? `${building.name}, niveau ${building.level}` : `${building.name}, à construire`
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      className="camp-scene__building"
      onClick={() => onSelect(building.id)}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return
        e.preventDefault()
        onSelect(building.id)
      }}
    >
      {/* Zone à toucher : l'image entière déborderait sur ses voisins. */}
      <circle cx={x} cy={y - 50} r="115" fill="transparent" />
      <g pointerEvents="none">
        <Sprite name={building.level ? `${building.id}-${getStage(building.level)}` : 'chantier'} spot={spot} size={4.4} aim={1.1} scale={0.88} />
      </g>
    </g>
  )
}

// Nom, niveau et chantier prêt : dessinés après tout le reste, sinon les
// bâtiments de devant les cachent.
function BuildingLabel({ building }) {
  const [x, y] = project(...SPOTS[building.id])
  return (
    <g pointerEvents="none" aria-hidden="true">
      <rect x={x - 95} y={y + 72} width="190" height="50" rx="25" fill="#0a0a0b" fillOpacity="0.82" />
      <text x={x} y={y + 109} textAnchor="middle" fontSize="35" fontWeight="700" fill="#fff">
        {building.name} {building.level || ''}
      </text>
      {building.ready && (
        <g className="camp-scene__ready">
          <circle cx={x + 108} cy={y + 97} r="38" fill="#c6ff3d" stroke="#0a0a0b" strokeWidth="5" />
          <text x={x + 108} y={y + 111} textAnchor="middle" fontSize="38">
            🔨
          </text>
        </g>
      )}
    </g>
  )
}

export function CampScene({ buildings, found, onSelect }) {
  const items = [
    ...buildings.map((b) => ({ key: b.id, spot: SPOTS[b.id], node: <Building building={b} onSelect={onSelect} /> })),
    ...found.map((id) => {
      const spot = LOOT_SPOTS[LOOT.findIndex((l) => l.id === id)]
      return { key: id, spot, node: <g pointerEvents="none"><Sprite name={id} spot={spot} size={2.2} aim={0.5} /></g> }
    }),
    // Du fond vers l'avant, pour que les objets se recouvrent dans le bon ordre.
  ].sort((a, b) => a.spot[0] + a.spot[1] - b.spot[0] - b.spot[1])

  return (
    <svg className="camp-scene" viewBox="15 40 1170 900" role="group" aria-label="Ton camp">
      <image href={`${import.meta.env.BASE_URL}camp/ile.webp`} width="1200" height="1000" />
      {items.map((item) => (
        <g key={item.key}>{item.node}</g>
      ))}
      {buildings.map((b) => (
        <BuildingLabel key={b.id} building={b} />
      ))}
    </svg>
  )
}
