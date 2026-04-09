(function () {
  function fillPetSelect(pets) {
    const select = document.getElementById('pet-select');
    select.innerHTML = pets.map(function (pet) {
      return `<option value="${pet.name}">${pet.name} (${pet.type})</option>`;
    }).join('');
  }

  function setupForm(onSubmit) {
    const form = document.getElementById('adoption-form');

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      const student = document.getElementById('student-name').value.trim();
      const pet = document.getElementById('pet-select').value;
      const reason = document.getElementById('reason').value.trim();

      if (!student || !pet || !reason) {
        return;
      }

      onSubmit({ student, pet, reason });
      form.reset();
      alert('Solicitud enviada con exito.');
    });
  }

  function init(config) {
    fillPetSelect(config.pets);
    setupForm(config.onSubmit);
  }

  window.AdoptionView = {
    init,
  };
})();
