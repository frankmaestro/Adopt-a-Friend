(function () {
  function renderRequests() {
    const list = document.getElementById('request-list');
    if (!list) {
      return;
    }

    const requests = window.StorageService.getRequests();

    if (!requests.length) {
      list.innerHTML = '<li class="empty">Aun no hay solicitudes.</li>';
      return;
    }

    list.innerHTML = requests.map(function (item) {
      return `
      <li class="request-item">
        <strong>${item.student}</strong> solicito adoptar a <strong>${item.pet}</strong>.
        <br />
        Motivo: ${item.reason}
      </li>`;
    }).join('');
  }

  function addRequest(data) {
    const requests = window.StorageService.getRequests();
    requests.push(data);
    window.StorageService.saveRequests(requests);
    renderRequests();
  }

  function setupClearButton() {
    const clearButton = document.getElementById('clear-requests');
    if (!clearButton) {
      return;
    }

    clearButton.addEventListener('click', function () {
      const ok = confirm('Seguro que deseas borrar todas las solicitudes?');
      if (!ok) {
        return;
      }

      window.StorageService.clearRequests();
      renderRequests();
      alert('Solicitudes eliminadas.');
    });
  }

  function init() {
    setupClearButton();
    renderRequests();
  }

  window.RequestsView = {
    init,
    addRequest,
    renderRequests,
  };
})();
