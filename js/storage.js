(function () {
  const STORAGE_KEY = 'student_requests';

  function getRequests() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (error) {
      return [];
    }
  }

  function saveRequests(requests) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
  }

  function clearRequests() {
    localStorage.removeItem(STORAGE_KEY);
  }

  window.StorageService = {
    getRequests,
    saveRequests,
    clearRequests,
  };
})();
