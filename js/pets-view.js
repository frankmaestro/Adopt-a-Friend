(function () {
  const PETS = [
    { id: 1, name: 'Toby', type: 'Perro', age: '2 anos' },
    { id: 2, name: 'Mora', type: 'Gato', age: '4 anos' },
    { id: 3, name: 'Copito', type: 'Otro', age: '1 ano' },
    { id: 4, name: 'Lola', type: 'Perro', age: '3 anos' },
    { id: 5, name: 'Simba', type: 'Gato', age: '5 anos' },
  ];

  let activeFilter = 'Todos';

  function renderPets() {
    const grid = document.getElementById('pets-grid');
    const filtered =
      activeFilter === 'Todos' ? PETS : PETS.filter(function (pet) {
        return pet.type === activeFilter;
      });

    grid.innerHTML = filtered.map(function (pet) {
      return `
      <article class="pet-item">
        <h3>${pet.name}</h3>
        <p>Tipo: ${pet.type}</p>
        <p>Edad: ${pet.age}</p>
        <a class="adopt-link" href="adopcion.html?pet=${encodeURIComponent(pet.name)}">Adoptar mascota</a>
      </article>`;
    }).join('');
  }

  function setupFilters() {
    const buttons = document.querySelectorAll('.filter-btn');

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        buttons.forEach(function (btn) {
          btn.classList.remove('active');
        });
        button.classList.add('active');
        activeFilter = button.dataset.filter;
        renderPets();
      });
    });
  }

  function init() {
    setupFilters();
    renderPets();
  }

  function getPets() {
    return PETS.slice();
  }

  window.PetsView = {
    init,
    getPets,
  };
})();
