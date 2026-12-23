import { Fragment, useEffect, useRef, useState } from 'react'
import { detectFoods, FOODS, getMealFoods, toggleFood } from '../domain/foods.js'
import { describeMeal, getMeals, MEAL_TIMES, UNSORTED, updateMeal } from '../domain/mealTimes.js'
import { useLongPress } from '../hooks/useLongPress.js'
import {
  addMealItem,
  createCustomFood,
  getAllFoods,
  getPortion,
  getProtein,
  moveMeal,
  moveMealItem,
  removeMealItem,
  removeTypedFood,
  searchFoods,
  setMealItemGrams,
  suggestFromText,
} from '../domain/meals.js'

const formatProtein = (food, grams) => {
  const protein = getProtein(food, grams)
  if (protein == null) return "protéines : voir l'étiquette"
  return `${protein < 1 ? 'moins de 1' : Math.round(protein)} g de protéines`
}

const formatPortion = ({ unit, unitName }, grams) => {
  if (!unit) return `${grams} g`
  const count = Math.round(grams / unit)
  return `${count} ${unitName}${count > 1 ? 's' : ''}`
}

// Boutons d'aliments, avec la portion proposée et ses protéines à côté.
function FoodList({ data, foods, onPick }) {
  return (
    <ul className="food-list">
      {foods.map((food) => {
        const grams = getPortion(data, food)
        return (
          <li key={food.id}>
            <button type="button" onClick={() => onPick(food)}>
              <span>{food.name}</span>
              <small>
                {formatPortion(food, grams)}, {formatProtein(food, grams)}
              </small>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

// "Mettre dans : Matin, Midi, Soir", sans le repas où l'on est déjà.
function MoveTo({ from, onMove }) {
  return (
    <div className="move-to">
      <span>Mettre dans</span>
      {MEAL_TIMES.filter((m) => m.id !== from).map((m) => (
        <button key={m.id} type="button" className="food-chip" onClick={() => onMove(m.id)}>
          {m.short}
        </button>
      ))}
    </div>
  )
}

// Une ligne par aliment. Portion, repas et retrait n'apparaissent qu'en la
// touchant (appui court ou long).
function MealItem({ item, mealId, onGrams, onMove, onRemove }) {
  const [open, setOpen] = useState(false)
  const press = useLongPress(
    () => setOpen(true),
    () => setOpen(!open),
  )
  // Saisie en cours, vide comprise : la portion enregistrée reste valide.
  const [draft, setDraft] = useState(null)
  const step = item.unit ?? (item.grams < 50 ? 5 : 10)
  return (
    <li className="meal-item">
      <button type="button" className="meal-item__name" aria-expanded={open} {...press}>
        <span>{item.name}</span>
        <small>
          {formatPortion(item, item.grams)}, {formatProtein(item, item.grams)}
        </small>
      </button>
      {open && (
        <span className="meal-item__portion">
          <button type="button" onClick={() => onGrams(item.grams - step)} disabled={item.grams <= step} aria-label={`Moins de ${item.name}`}>
            −
          </button>
          {item.unit ? (
            <span>{formatPortion(item, item.grams)}</span>
          ) : (
            <label>
              <input
                type="number"
                inputMode="numeric"
                min="1"
                value={draft ?? item.grams}
                aria-label={`Grammes de ${item.name}`}
                onChange={(e) => {
                  setDraft(e.target.value)
                  if (Number(e.target.value) > 0) onGrams(Number(e.target.value))
                }}
                onBlur={() => setDraft(null)}
              />
              g
            </label>
          )}
          <button type="button" onClick={() => onGrams(item.grams + step)} aria-label={`Plus de ${item.name}`}>
            +
          </button>
          <button type="button" className="meal-item__remove" onClick={onRemove} aria-label={`Retirer ${item.name}`}>
            Retirer
          </button>
        </span>
      )}
      {open && <MoveTo from={mealId} onMove={onMove} />}
    </li>
  )
}

// Aliment absent de la liste : une famille, et les protéines si on les a.
function CustomFood({ name, onAdd }) {
  const [family, setFamily] = useState('other')
  const [protein, setProtein] = useState('')
  return (
    <div className="custom-food">
      <p className="journal-card__label">« {name} » n&apos;est pas dans la liste ? Ajoute-le.</p>
      <div className="custom-food__fields">
        <label>
          <span>Famille</span>
          <select value={family} onChange={(e) => setFamily(e.target.value)}>
            {FOODS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Protéines pour 100 g</span>
          <input
            type="number"
            inputMode="decimal"
            step="any"
            min="0"
            max="100"
            placeholder="facultatif"
            value={protein}
            onChange={(e) => setProtein(e.target.value)}
          />
        </label>
      </div>
      <button
        type="button"
        className="food-chip"
        onClick={() =>
          onAdd(createCustomFood({ name, family, protein: protein === '' ? null : Math.min(100, Math.max(0, Number(protein))) }))
        }
      >
        + Ajouter « {name} »
      </button>
    </div>
  )
}

// Les repas du jour : une ligne chacun, un seul ouvert à la fois. Les notes
// d'avant les repas séparés gardent leur ligne tant qu'il y en a.
export function DayMeals({ data, setData, dayKey, assisted }) {
  const [openId, setOpenId] = useState(null)
  const meals = getMeals(data.journal?.[dayKey]).filter(
    (m) => m.id !== UNSORTED.id || m.id === openId || m.meals.trim() || m.items.length > 0 || Object.values(m.foods ?? {}).some(Boolean),
  )
  return (
    <ul className="day-meals">
      {meals.map((meal) => (
        <MealRow
          key={meal.id}
          data={data}
          setData={setData}
          dayKey={dayKey}
          meal={meal}
          assisted={assisted}
          open={meal.id === openId}
          onToggle={() => setOpenId(meal.id === openId ? null : meal.id)}
          onMove={(toId) => {
            setData((current) => moveMeal(current, dayKey, meal.id, toId))
            setOpenId(null)
          }}
        />
      ))}
    </ul>
  )
}

function getMealSummary(meal) {
  const text = describeMeal(meal)
  if (text) return text
  const foods = getMealFoods(meal)
  return FOODS.filter((f) => foods.has(f.id)).map((f) => f.name).join(' ; ')
}

function MealRow({ data, setData, dayKey, meal, assisted, open, onToggle, onMove }) {
  const row = useRef(null)
  const [moving, setMoving] = useState(false)
  const summary = getMealSummary(meal)
  // Appui long sur un repas noté : le changer de moment.
  const press = useLongPress(
    () => summary && setMoving(true),
    () => {
      if (moving) setMoving(false)
      else onToggle()
    },
  )
  // Le repas ouvert au-dessus vient de se replier : garder celui-ci en vue.
  useEffect(() => {
    if (open) row.current.scrollIntoView({ block: 'nearest' })
  }, [open])
  return (
    <li ref={row}>
      <button type="button" className="day-meals__row" aria-expanded={open} {...press}>
        <span aria-hidden="true">{meal.icon}</span>
        <span className="day-meals__text">
          <strong>{meal.name}</strong>
          {!open && summary && <small>{summary}</small>}
        </span>
        <span className="day-meals__sign" aria-hidden="true">
          {open ? '▴' : summary ? '▾' : '+'}
        </span>
      </button>
      {summary && (moving || (open && meal.id === UNSORTED.id)) && (
        <MoveTo
          from={meal.id}
          onMove={(toId) => {
            setMoving(false)
            onMove(toId)
          }}
        />
      )}
      {open && <MealEditor data={data} setData={setData} dayKey={dayKey} meal={meal} assisted={assisted} />}
    </li>
  )
}

// Repas ouvert : les aliments ajoutés, un champ, et la liste derrière un lien.
function MealEditor({ data, setData, dayKey, meal, assisted }) {
  const text = meal.meals
  const suggested = assisted ? suggestFromText(getAllFoods(data), text) : []
  const detected = assisted ? detectFoods(text) : []
  const recognized = FOODS.filter((f) => detected.includes(f.id)).map((f) => f.name.toLowerCase())
  const add = (current, food) => addMealItem(current, dayKey, food, meal.id)

  return (
    <div className="day-meals__editor">
      {meal.items.length > 0 && (
        <ul className="meal-items">
          {meal.items.map((item) => (
            <MealItem
              key={item.id}
              item={item}
              mealId={meal.id}
              onMove={(time) => setData((current) => moveMealItem(current, dayKey, item.id, time))}
              onGrams={(grams) => setData((current) => setMealItemGrams(current, dayKey, item, grams))}
              onRemove={() => setData((current) => removeMealItem(current, dayKey, item.id))}
            />
          ))}
        </ul>
      )}
      <textarea
        rows={2}
        value={text}
        onChange={(e) => setData((current) => updateMeal(current, dayKey, meal.id, { meals: e.target.value }))}
        placeholder="Écris ce que tu as mangé"
        aria-label={`${meal.name} : ce que tu as mangé`}
      />
      {suggested.length > 0 && (
        <FoodList
          data={data}
          foods={suggested}
          onPick={(food) =>
            setData((current) => updateMeal(add(current, food), dayKey, meal.id, { meals: removeTypedFood(text, food) }))
          }
        />
      )}
      {recognized.length > 0 && <p className="journal-card__hint">✓ Compris : {recognized.join(', ')}</p>}
      {assisted && (
        <FoodPicker
          data={data}
          meal={meal}
          onPick={(food) => setData((current) => add(current, food))}
          onCreate={(food) =>
            setData((current) => add({ ...current, customFoods: [...(current.customFoods ?? []), food] }, food))
          }
          onToggle={(id) => setData((current) => updateMeal(current, dayKey, meal.id, { foods: toggleFood(meal, id) }))}
        />
      )}
    </div>
  )
}

// Recherche et listes par famille, repliées par défaut. En vert : dans ce repas.
function FoodPicker({ data, meal, onPick, onCreate, onToggle }) {
  const [query, setQuery] = useState('')
  const [family, setFamily] = useState(null)
  const mealFoods = getMealFoods(meal)
  const allFoods = getAllFoods(data)
  const wanted = query.trim()
  const found = searchFoods(allFoods, query, 8)

  return (
    <details className="journal-more">
      <summary>Choisir dans la liste</summary>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Chercher un aliment"
        aria-label="Chercher un aliment"
      />
      {found.length > 0 && (
        <FoodList
          data={data}
          foods={found}
          onPick={(food) => {
            onPick(food)
            setQuery('')
          }}
        />
      )}
      {wanted.length >= 3 && !found.some((f) => f.name.toLowerCase() === wanted.toLowerCase()) && (
        <CustomFood
          name={wanted}
          onAdd={(food) => {
            onCreate(food)
            setQuery('')
          }}
        />
      )}
      {!wanted && (
        <div className="food-chips">
          {/* Le tiroir s'ouvre juste sous la famille touchée. */}
          {FOODS.map((f) => (
            <Fragment key={f.id}>
              <button
                type="button"
                className={`food-chip${mealFoods.has(f.id) ? ' food-chip--on' : ''}${f.id === family ? ' food-chip--open' : ''}`}
                aria-expanded={f.id === family}
                onClick={() => setFamily(f.id === family ? null : f.id)}
              >
                {f.name}
              </button>
              {f.id === family && (
                <div className="food-family" role="region" aria-label={f.name}>
                  {!meal.items.some((i) => i.family === f.id) && (
                    <button type="button" className="food-chip" onClick={() => onToggle(f.id)}>
                      {mealFoods.has(f.id) ? 'Retirer du repas' : 'Ajouter sans préciser'}
                    </button>
                  )}
                  <FoodList data={data} foods={allFoods.filter((food) => food.family === f.id)} onPick={onPick} />
                </div>
              )}
            </Fragment>
          ))}
        </div>
      )}
      <p className="journal-card__hint">Portions estimées, à corriger. Protéines : table Ciqual 2025 (Anses).</p>
    </details>
  )
}
