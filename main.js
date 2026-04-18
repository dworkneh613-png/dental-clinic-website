// --- 1. FIREBASE CONFIG ---
const firebaseConfig = {
    apiKey: "AIzaSyAHxUZwdcmUElbaNV9_cZsQ7yfI5WNzeOU",
    authDomain: "nexus-furniture-solution.firebaseapp.com",
    databaseURL: "https://nexus-furniture-solution-default-rtdb.firebaseio.com",
    projectId: "nexus-furniture-solution",
    appId: "1:1047431269286:web:33627839ec2a9a66661d67"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.database();

// --- 2. BOOKING ENGINE LOGIC ---
let currentBookingStep = 1;
let selectedSlot = "";

function nextStep(n) {
    const current = document.getElementById(`step${n-1}`);
    const next = document.getElementById(`step${n}`);
    if(!current || !next) return;

    gsap.to(current, { opacity: 0, y: -20, duration: 0.4, onComplete: () => {
        current.classList.add('hidden');
        next.classList.remove('hidden');
        gsap.fromTo(next, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 });
        document.getElementById(`tag${n}`).classList.remove('opacity-20');
        document.getElementById(`tag${n}`).classList.add('text-[--dental-blue]');
    }});
}

function selectTime(time, btn) {
    selectedSlot = time;
    document.querySelectorAll('.slot-btn').forEach(b => {
        b.classList.remove('bg-[--dental-blue]', 'text-white');
        b.classList.add('bg-white', 'text-black');
    });
    btn.classList.remove('bg-white', 'text-black');
    btn.classList.add('bg-[--dental-blue]', 'text-white');
}

// --- 3. SUBMISSION & SUCCESS ---
const bookingForm = document.getElementById('nanoBookingForm');
if(bookingForm) {
    bookingForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const appointment = {
            patientName: document.getElementById('pName').value,
            patientPhone: document.getElementById('pPhone').value,
            specialty: document.getElementById('pSpec').value,
            doctor: document.getElementById('pDoc').value,
            time: selectedSlot,
            status: 'Pending',
            timestamp: Date.now()
        };

        if(!selectedSlot) return alert("Please select a time slot");

        // A. Save to Firebase
        db.ref('nano_appointments').push(appointment).then(() => {
            
            // B. GSAP Success Animation
            showSuccessOverlay();

            // C. Email Notification (EmailJS)
            emailjs.send("service_id", "template_id", {
                patient: appointment.patientName,
                doctor: appointment.doctor,
                time: appointment.time,
                to_email: "dworkneh613@gmail.com"
            });

            // D. WhatsApp Redirect
            const waMsg = `New Appointment! %0AName: ${appointment.patientName}%0AService: ${appointment.specialty}%0ATime: ${appointment.time}. Please confirm!`;
            setTimeout(() => {
                window.location.href = `https://wa.me/251913697326?text=${waMsg}`;
            }, 3000);
        });
    });
}

function showSuccessOverlay() {
    const overlay = document.createElement('div');
    overlay.className = "fixed inset-0 z-[600] flex items-center justify-center bg-white/95 backdrop-blur-xl";
    overlay.innerHTML = `
        <div class="text-center">
            <div id="success-circle" class="w-24 h-24 border-4 border-[#007BFF] rounded-full flex items-center justify-center mx-auto mb-6">
                <i data-lucide="check" class="text-[#007BFF] w-12 h-12"></i>
            </div>
            <h2 class="text-4xl font-black uppercase tracking-tighter mb-2">Appointment Confirmed</h2>
            <p class="text-[10px] font-bold uppercase tracking-[0.4em] opacity-40">Connecting to Concierge...</p>
        </div>`;
    document.body.appendChild(overlay);
    lucide.createIcons();
    gsap.from("#success-circle", { scale: 0.5, opacity: 0, duration: 1, ease: "back.out(1.7)" });
}