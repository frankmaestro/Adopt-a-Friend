document.addEventListener('DOMContentLoaded', function () {
  const pets = window.PetsView.getPets();

  window.AdoptionView.init({
    pets,
    onSubmit: function (requestData) {
      window.RequestsView.addRequest(requestData);
    },
  });

  const params = new URLSearchParams(window.location.search);
  const selectedPet = params.get('pet');
  if (selectedPet) {
    const select = document.getElementById('pet-select');
    if (select) {
      const exists = Array.from(select.options).some(function (option) {
        return option.value === selectedPet;
      });
      if (exists) {
        select.value = selectedPet;
      }
    }
  }
});
