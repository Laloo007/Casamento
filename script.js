// ==============================
// Countdown Logic
// ==============================
const weddingDate = new Date("May 16, 2026 09:00:00").getTime();

function updateCountdown() {
  const now = new Date().getTime();
  const distance = weddingDate - now;

  if (distance < 0) {
    document.getElementById("countdown").innerHTML =
      "<h3 class='font-serif text-2xl'>O Grande Dia Chegou!</h3>";
    return;
  }

  const days    = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours   = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((distance % (1000 * 60)) / 1000);

  document.getElementById("days").innerText    = days.toString().padStart(2, '0');
  document.getElementById("hours").innerText   = hours.toString().padStart(2, '0');
  document.getElementById("minutes").innerText = minutes.toString().padStart(2, '0');
  document.getElementById("seconds").innerText = seconds.toString().padStart(2, '0');
}

setInterval(updateCountdown, 1000);
updateCountdown();

// ==============================
// Gift Modal Logic
// ==============================
const modalOverlay = document.getElementById('gift-modal-overlay');
const openModalBtn  = document.getElementById('open-gift-modal');
const closeModalBtn = document.getElementById('modal-close');

openModalBtn.addEventListener('click', () => {
  modalOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
});

function closeModal() {
  modalOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

closeModalBtn.addEventListener('click', closeModal);

modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

// ==============================
// WhatsApp Button Logic
// ==============================
document.getElementById('whatsapp-send').addEventListener('click', () => {
  const phone   = '258840647071';
  const message = encodeURIComponent('Olá! Gostaria de enviar um presente para o casal Hasnaa & Cláudio. Segue em anexo o comprovativo de transferência. 💛');
  window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
});

// ==============================
// Supabase & RSVP Logic
// ==============================
const SUPABASE_URL = 'https://nkbugqhksfdygqmyrhfl.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5rYnVncWhrc2ZkeWdxbXlyaGZsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM0MDY0MjIsImV4cCI6MjA4ODk4MjQyMn0.vK-IsQYWh2Y9zZzK4txD9SCPM1ZEcRutWglV_nqkR3I';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Modal DOM Elements
const rsvpOverlay    = document.getElementById('rsvp-modal-overlay');
const rsvpOpenBtn    = document.getElementById('rsvp-btn');
const rsvpCloseBtn   = document.getElementById('rsvp-modal-close');
const rsvpFinishBtn  = document.getElementById('rsvp-finish-btn');
const step1          = document.getElementById('rsvp-step-1');
const step2          = document.getElementById('rsvp-step-2');
const step3          = document.getElementById('rsvp-step-3');

// Form DOM Elements
const searchInput   = document.getElementById('rsvp-name-input');
const searchBtn     = document.getElementById('rsvp-search-btn');
const errorMsg      = document.getElementById('rsvp-error-msg');
const welcomeMsg    = document.getElementById('rsvp-welcome-msg');
const guestsCont    = document.getElementById('rsvp-guests-container');
const guestsSelect  = document.getElementById('rsvp-guests-select');
const confirmBtn    = document.getElementById('rsvp-confirm-btn');

// State
let currentGuest = null;

function resetRsvpModal() {
  step1.classList.remove('hidden');
  step2.classList.add('hidden');
  step3.classList.add('hidden');
  searchInput.value = '';
  errorMsg.classList.add('hidden');
  currentGuest = null;
}

function openRsvpModal() {
  resetRsvpModal();
  rsvpOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeRsvpModal() {
  rsvpOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

// Event Listeners for Modal Toggle
rsvpOpenBtn.addEventListener('click', openRsvpModal);
rsvpCloseBtn.addEventListener('click', closeRsvpModal);
rsvpFinishBtn.addEventListener('click', closeRsvpModal);
rsvpOverlay.addEventListener('click', (e) => {
  if (e.target === rsvpOverlay) closeRsvpModal();
});

// Step 1: Search Name
searchBtn.addEventListener('click', async () => {
  const name = searchInput.value.trim();
  if (!name) return;

  searchBtn.disabled = true;
  searchBtn.innerText = 'A PROCURAR...';
  errorMsg.classList.add('hidden');

  try {
    const { data, error } = await supabaseClient
      .from('convidados')
      .select('*')
      .ilike('nome_convidado', `%${name}%`)
      .limit(1);

    if (error) throw error;

    if (data && data.length > 0) {
      currentGuest = data[0];
      
      if (currentGuest.confirmado) {
        errorMsg.innerText = 'Este convite já foi confirmado!';
        errorMsg.classList.remove('hidden');
      } else {
        // Move to Step 2
        welcomeMsg.innerText = `Olá, ${currentGuest.nome_convidado}!`;
        
        // Handle max_acompanhantes
        if (currentGuest.max_acompanhantes > 0) {
          guestsCont.classList.remove('hidden');
          guestsSelect.innerHTML = '';
          const maxTotal = currentGuest.max_acompanhantes + 1; // Guest + Companions
          
          for (let i = 1; i <= maxTotal; i++) {
            const option = document.createElement('option');
            option.value = i;
            option.innerText = i === 1 ? '1 pessoa (Apenas Eu)' : `${i} pessoas`;
            guestsSelect.appendChild(option);
          }
        } else {
          guestsCont.classList.add('hidden');
        }

        step1.classList.add('hidden');
        step2.classList.remove('hidden');
      }
    } else {
      errorMsg.innerText = 'Desculpe, não conseguimos encontrar o seu nome na lista.';
      errorMsg.classList.remove('hidden');
    }
  } catch (err) {
    console.error('Supabase Error:', err);
    if (err.code === '42501') {
      errorMsg.innerText = 'Permissão de leitura negada (RLS). Verifique as políticas no Supabase.';
    } else {
      errorMsg.innerText = 'Ocorreu um erro ao comunicar com a base de dados. Tente mais tarde.';
    }
    errorMsg.classList.remove('hidden');
  } finally {
    searchBtn.disabled = false;
    searchBtn.innerText = 'PESQUISAR';
  }
});

// Step 2: Confirm Presence
confirmBtn.addEventListener('click', async () => {
  if (!currentGuest) return;

  confirmBtn.disabled = true;
  confirmBtn.innerText = 'A CONFIRMAR...';

  // Determine quantity
  let qty = 1; // default to 1 for individual
  if (currentGuest.max_acompanhantes > 0) {
    qty = parseInt(guestsSelect.value, 10);
  }

  try {
    const { error } = await supabaseClient
      .from('convidados')
      .update({ 
        confirmado: true,
        qtd_confirmada: qty
      })
      .eq('nome_convidado', currentGuest.nome_convidado); // Using name or ID if available

    if (error) throw error;

    // Move to Step 3
    step2.classList.add('hidden');
    step3.classList.remove('hidden');
    
  } catch (err) {
    console.error('Update Error:', err);
    if (err.code === '42501') {
      alert('Erro: Permissão de atualização negada (RLS). Por favor, contacte o administrador.');
    } else {
      alert('Ocorreu um erro ao confirmar. Por favor, tente novamente.');
    }
  } finally {
    confirmBtn.disabled = false;
    confirmBtn.innerText = 'CONFIRMAR PRESENÇA';
  }
});



// ==============================
// Ver Local Button
// ==============================
document.getElementById('ver-local-btn').addEventListener('click', () => {
  window.open('https://maps.app.goo.gl/UtE4udmLvSw2EaXZ8', '_blank');
});

// ==============================
// Music Toggle Logic
// ==============================
const music = document.getElementById('bg-music');
const musicBtn = document.getElementById('music-toggle');
const musicIconPlaying = document.getElementById('music-icon-playing');
const musicIconPaused = document.getElementById('music-icon-paused');

let isMusicPlaying = false;

function updateMusicIcons() {
  if (isMusicPlaying) {
    musicIconPlaying.classList.remove('hidden');
    musicIconPaused.classList.add('hidden');
    musicBtn.classList.remove('pulse');
  } else {
    musicIconPlaying.classList.add('hidden');
    musicIconPaused.classList.remove('hidden');
    musicBtn.classList.add('pulse');
  }
}

function toggleMusic() {
  if (isMusicPlaying) {
    music.pause();
    isMusicPlaying = false;
  } else {
    music.play().then(() => {
      isMusicPlaying = true;
      updateMusicIcons();
    }).catch(e => {
      console.log("Autoplay blocked");
    });
    return; // updateMusicIcons will be called in the .then()
  }
  updateMusicIcons();
}

musicBtn.addEventListener('click', toggleMusic);

// Auto-play attempt on load
window.addEventListener('DOMContentLoaded', () => {
  music.play().then(() => {
    isMusicPlaying = true;
    updateMusicIcons();
  }).catch(() => {
    console.log("Autoplay blocked by browser. Music will start on first interaction.");
    musicBtn.classList.add('pulse');
  });
});

// Start music on first click anywhere if browser blocked it
document.addEventListener('click', () => {
  if (!isMusicPlaying) {
    music.play().then(() => {
      isMusicPlaying = true;
      updateMusicIcons();
    }).catch(e => console.log("Playback failed:", e));
  }
}, { once: true });
