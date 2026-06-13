document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const pickBtn = document.getElementById('pick-btn');
  const nameDisplay = document.getElementById('name-display');
  const presenterCard = document.getElementById('presenter-card');
  
  const teacherModal = document.getElementById('teacher-modal');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const saveSettingsBtn = document.getElementById('save-settings-btn');
  const studentListInput = document.getElementById('student-list');
  const secretOrderInput = document.getElementById('secret-order');

  // State
  let students = ['홍길동', '홍길순', '뽀빠이', '둥글이', '루루'];
  let secretOrder = [];
  let isPicking = false;

  // Initialization
  loadSettings();

  // Pick Logic
  pickBtn.addEventListener('click', () => {
    if (isPicking) return;
    if (students.length === 0 && secretOrder.length === 0) {
      alert("No students added! Please add students first.");
      return;
    }

    isPicking = true;
    pickBtn.disabled = true;
    presenterCard.classList.add('picking');
    
    // Determine the target name
    let targetName = "";
    
    // The Teacher's secret logic:
    if (secretOrder.length > 0) {
      targetName = secretOrder[0];
      // We do not immediately remove it to allow animation
    } else {
      // Pick purely random from the main list if no secret order
      const randomIndex = Math.floor(Math.random() * students.length);
      targetName = students[randomIndex];
    }

    // Animation variables
    const duration = 3000; // 3 seconds
    const intervalTime = 50; // Update every 50ms
    let elapsed = 0;

    const allPool = [...new Set([...students, ...secretOrder])];
    if (allPool.length === 0) allPool.push("No Names");

    const timer = setInterval(() => {
      elapsed += intervalTime;
      
      // Slot machine effect: show random names rapidly
      const randomDisplay = allPool[Math.floor(Math.random() * allPool.length)];
      nameDisplay.textContent = randomDisplay;

      if (elapsed >= duration) {
        clearInterval(timer);
        
        // Final reveal
        nameDisplay.textContent = targetName;
        presenterCard.classList.remove('picking');
        nameDisplay.style.animation = 'flash 0.5s ease';
        
        // Remove animation property after it finishes so it can be retriggered
        setTimeout(() => {
          nameDisplay.style.animation = '';
        }, 500);

        // Update secret order state if we used it
        if (secretOrder.length > 0) {
          secretOrder.shift(); // Remove the used name
          saveSettingsToLocalStorage(); // Persist the update
        }

        isPicking = false;
        pickBtn.disabled = false;
      }
    }, intervalTime);
  });

  // --- Teacher Modal Logic ---

  // Listen for Ctrl + Shift + T
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 't') {
      e.preventDefault();
      openModal();
    }
  });

  closeModalBtn.addEventListener('click', closeModal);
  teacherModal.addEventListener('click', (e) => {
    if (e.target === teacherModal) {
      closeModal();
    }
  });

  saveSettingsBtn.addEventListener('click', () => {
    students = parseTextarea(studentListInput.value);
    secretOrder = parseTextarea(secretOrderInput.value);
    saveSettingsToLocalStorage();
    
    // Visual feedback
    const originalText = saveSettingsBtn.textContent;
    saveSettingsBtn.textContent = 'Saved!';
    setTimeout(() => {
      saveSettingsBtn.textContent = originalText;
      closeModal();
    }, 1000);
  });

  // Helpers
  function openModal() {
    loadSettings(); // Refresh textareas
    teacherModal.classList.add('active');
  }

  function closeModal() {
    teacherModal.classList.remove('active');
  }

  function parseTextarea(text) {
    return text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  }

  function loadSettings() {
    const savedStudents = localStorage.getItem('rpp_students');
    const savedSecret = localStorage.getItem('rpp_secret');

    if (savedStudents) {
      students = JSON.parse(savedStudents);
    }
    studentListInput.value = students.join('\n');
    
    if (savedSecret) {
      secretOrder = JSON.parse(savedSecret);
      secretOrderInput.value = secretOrder.join('\n');
    }
  }

  function saveSettingsToLocalStorage() {
    localStorage.setItem('rpp_students', JSON.stringify(students));
    localStorage.setItem('rpp_secret', JSON.stringify(secretOrder));
  }
});
