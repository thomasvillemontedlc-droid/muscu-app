import { Fragment, useState } from 'react'
import { detectFoods, FOODS, getDayFoods, toggleFood } from '../domain/foods.js'
import {
  addMealItem,
  completeMealText,
  createCustomFood,
  getAllFoods,
  getPortion,
  getProtein,
  removeMealItem,
  searchFoods,
  setMealItemGrams,
  suggestFromText,
} from '../domain/meals.js'
import { updateJournalDay } from '../domain/journal.js'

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

function MealItem({ item, onGrams, onRemove }) {
  // Saisie en cours, vide comprise : la portion enregistrée reste valide.
  const [draft, setDraft] = useState(null)
  const step = item.unit ?? (item.grams < 50 ? 5 : 10)
  return (
    <li className="meal-item">
      <span className="meal-item__name">
        {item.name}
        <small>{formatProtein(item, item.grams)}</small>
      </span>
      <button type="button" className="meal-item__remove" onClick={onRemove} aria-label={`Retirer ${item.name}`}>
        ✕
      </button>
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
      </span>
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

// Repas en texte libre : les aliments qui commencent par le mot en cours sont
// proposés dessous.
export function MealText({ data, setData, dayKey, suggest }) {
  const text = data.journal?.[dayKey]?.meals ?? ''
  const foods = suggest ? suggestFromText(getAllFoods(data), text) : []
  const detected = suggest ? detectFoods(text) : []
  const recognized = FOODS.filter((f) => detected.includes(f.id)).map((f) => f.name.toLowerCase())
  const save = (current, meals) => ({ ...current, journal: updateJournalDay(current.journal, dayKey, { meals }) })
  return (
    <>
      <textarea
        rows={4}
        value={text}
        onChange={(e) => setData((current) => save(current, e.target.value))}
        placeholder="Ex : midi poulet riz, soir omelette et pain"
        aria-label="Ce que tu as mangé"
      />
      {recognized.length > 0 && (
        <p className="journal-card__hint">Reconnu dans ton texte : {recognized.join(', ')}. Faux ? Corrige dans « Choisir par famille ».</p>
      )}
      {foods.length > 0 && (
        <FoodList
          data={data}
          foods={foods}
          onPick={(food) => setData((current) => save(addMealItem(current, dayKey, food), completeMealText(text, food)))}
        />
      )}
    </>
  )
}

// Aliments précis du jour : recherche, listes par famille, portions.
export function MealFoods({ data, setData, dayKey }) {
  const [query, setQuery] = useState('')
  const [family, setFamily] = useState(null)
  const entry = data.journal?.[dayKey] ?? {}
  const dayFoods = getDayFoods(entry)
  const allFoods = getAllFoods(data)
  const found = searchFoods(allFoods, query, 8)
  const opened = FOODS.find((f) => f.id === family)
  const inItems = (id) => (entry.items ?? []).some((i) => i.family === id)

  function pick(food) {
    setData((current) => addMealItem(current, dayKey, food))
    setQuery('')
  }

  return (
    <>
      {entry.items?.length > 0 && (
        <ul className="meal-items">
          {entry.items.map((item) => (
            <MealItem
              key={item.id}
              item={item}
              onGrams={(grams) => setData((current) => setMealItemGrams(current, dayKey, item, grams))}
              onRemove={() => setData((current) => removeMealItem(current, dayKey, item.id))}
            />
          ))}
        </ul>
      )}

      <label>
        <span className="journal-card__label meal-search__label">Ajouter un aliment précis</span>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ex : pou, len, piz" />
      </label>
      {found.length > 0 && <FoodList data={data} foods={found} onPick={pick} />}
      {query.trim().length >= 3 && !found.some((f) => f.name.toLowerCase() === query.trim().toLowerCase()) && (
        <CustomFood
          name={query.trim()}
          onAdd={(food) => {
            setData((current) => addMealItem({ ...current, customFoods: [...(current.customFoods ?? []), food] }, dayKey, food))
            setQuery('')
          }}
        />
      )}

      <details className="journal-more">
        <summary>Choisir par famille</summary>
        <p className="journal-card__hint">En vert : au menu du jour.</p>
      <div className="food-chips">
        {/* Le tiroir s'ouvre juste sous la famille touchée. */}
        {FOODS.map((f) => (
          <Fragment key={f.id}>
            <button
              type="button"
              className={`food-chip${dayFoods.has(f.id) ? ' food-chip--on' : ''}${f.id === family ? ' food-chip--open' : ''}`}
              aria-expanded={f.id === family}
              onClick={() => setFamily(f.id === family ? null : f.id)}
            >
              {f.name}
            </button>
            {f === opened && (
              <div className="food-family" role="region" aria-label={opened.name}>
                {!inItems(opened.id) && (
                  <button
                    type="button"
                    className="food-chip"
                    onClick={() =>
                      setData((current) => ({
                        ...current,
                        journal: updateJournalDay(current.journal, dayKey, {
                          foods: toggleFood(current.journal?.[dayKey], opened.id),
                        }),
                      }))
                    }
                  >
                    {dayFoods.has(opened.id) ? 'Retirer du menu' : 'Au menu, sans préciser'}
                  </button>
                )}
                <FoodList data={data} foods={allFoods.filter((f) => f.family === opened.id)} onPick={pick} />
              </div>
            )}
          </Fragment>
        ))}
      </div>
      <p className="journal-card__hint">
        Protéines : table Ciqual 2025 de l&apos;Anses. Les portions (cuites) sont des estimations adaptées à ta taille et
        ton poids. Corrige-les : l&apos;app retient la tienne.
      </p>
      </details>
    </>
  )
}
