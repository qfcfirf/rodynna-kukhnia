'use strict';

const collection = document.getElementById('cards');
const filters = document.getElementById('filters');
const backup = document.getElementById('backup');

function readSavedRecipes() {
  try {
    const records = JSON.parse(localStorage.getItem('rodynna-recipes-v1') || '[]');
    return records.filter(recipe => recipe &&
      ['id', 'cuisine', 'title', 'ingredients', 'steps', 'note'].every(field => typeof recipe[field] === 'string'));
  } catch {
    return [];
  }
}

function textElement(tag, value) {
  const element = document.createElement(tag);
  element.textContent = value;
  return element;
}

function displaySavedRecipe(recipe) {
  const existing = Array.from(collection.children).find(card => card.dataset.id === recipe.id);
  const card = existing || document.createElement('details');
  card.className = 'card';
  card.dataset.id = recipe.id;
  card.dataset.cuisine = recipe.cuisine;
  const summary = document.createElement('summary');
  summary.append(textElement('small', recipe.cuisine + ' кухня'), textElement('b', recipe.title));
  card.replaceChildren(summary);
  for (const [label, value] of [['Інгредієнти', recipe.ingredients], ['Приготування', recipe.steps], ['Мої примітки', recipe.note]]) {
    if (value) card.append(textElement('h3', label), textElement('p', value));
  }
  if (!existing) collection.append(card);
}

const saved = readSavedRecipes();
saved.forEach(displaySavedRecipe);
const cards = Array.from(collection.children);
const cuisines = [...new Set(cards.map(card => card.dataset.cuisine))].sort((a,b) => a.localeCompare(b,'uk'));
for (const cuisine of ['', ...cuisines]) {
  const button = textElement('button', cuisine || 'Усі кухні');
  button.setAttribute('aria-pressed', String(!cuisine));
  button.onclick = () => {
    for (const option of filters.children) option.setAttribute('aria-pressed', String(option === button));
    for (const card of cards) card.hidden = Boolean(cuisine && card.dataset.cuisine !== cuisine);
  };
  filters.append(button);
}

backup.hidden = !saved.length;
backup.onclick = () => {
  const file = new Blob([JSON.stringify(saved, null, 2)], {type: 'application/json'});
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'rodynna-kukhnia.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
};
