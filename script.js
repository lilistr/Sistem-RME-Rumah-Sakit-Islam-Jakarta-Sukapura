// ===== USER DATA & AUTHENTICATION =====
const users = {
    'admin': { password: 'admin123', role: 'admin', name: 'Admin Sistem' },
    'dokter': { password: 'dokter123', role: 'dokter', name: 'Dr. Hasan Wijaya' }
};

let currentSession = {
    user: null,
    role: null,
    loginTime: null,
    lastActivity: null
};

// ===== ACTIVITY LOG =====
let activityLog = [];

function logActivity(action, status = 'success') {
    const log = {
        timestamp: new Date().toLocaleString('id-ID'),
        user: currentSession.user || 'Unknown',
        role: currentSession.role || 'Unknown',
        action: action,
        status: status
    };
    
    activityLog.push(log);
    console.log('Activity Logged:', log);
    
    // Update audit trail display if on that page
    updateAuditTrail();
}

// ===== PASSWORD TOGGLE =====
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const toggleIcon = document.querySelector('.toggle-password');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleIcon.textContent = '🙈';
    } else {
        passwordInput.type = 'password';
        toggleIcon.textContent = '👁️';
    }
}

// ===== LOGIN FUNCTIONALITY =====
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    
    // Validation
    if (!username || !password || !role) {
        showNotification('Harap lengkapi semua field!', 'error');
        logActivity(`Login gagal - Field tidak lengkap (${username})`, 'failed');
        return;
    }
    
    // Authentication
    if (users[username] && users[username].password === password && users[username].role === role) {
        // Successful login
        currentSession = {
            user: users[username].name,
            role: role,
            loginTime: new Date(),
            lastActivity: new Date()
        };
        
        // Update UI
        document.getElementById('currentUser').textContent = `👤 ${currentSession.user}`;
        document.getElementById('currentRole').textContent = getRoleDisplay(role);
        
        // Log activity
        logActivity(`Login berhasil sebagai ${getRoleDisplay(role)}`);
        
        // Show notification
        showNotification(`Selamat datang, ${currentSession.user}!`, 'success');
        
        // Switch to dashboard
        setTimeout(() => {
            document.getElementById('loginPage').classList.remove('active');
            document.getElementById('dashboardPage').classList.add('active');
            
            // SECURITY: Enable scrolling after successful login
            document.body.style.overflow = 'auto';
            
            // Start session timer
            startSessionTimer();
        }, 1000);
        
    } else {
        // Failed login
        showNotification('Username, password, atau role salah!', 'error');
        logActivity(`Percobaan login gagal - Kredensial salah (${username})`, 'failed');
    }
});

// ===== ROLE DISPLAY =====
function getRoleDisplay(role) {
    const roleMap = {
        'admin': 'Administrator',
        'dokter': 'Dokter'
    };
    return roleMap[role] || role;
}

// ===== SESSION MANAGEMENT =====
function startSessionTimer() {
    // Auto logout after 30 minutes of inactivity
    const TIMEOUT = 30 * 60 * 1000; // 30 minutes
    
    let timeoutId;
    
    function resetTimer() {
        clearTimeout(timeoutId);
        currentSession.lastActivity = new Date();
        
        timeoutId = setTimeout(() => {
            showNotification('Sesi Anda telah berakhir karena tidak ada aktivitas.', 'warning');
            logActivity('Logout otomatis - Sesi timeout', 'warning');
            setTimeout(() => {
                logout();
            }, 2000);
        }, TIMEOUT);
    }
    
    // Reset timer on any activity
    document.addEventListener('click', resetTimer);
    document.addEventListener('keypress', resetTimer);
    document.addEventListener('scroll', resetTimer);
    
    resetTimer();
}

// ===== LOGOUT =====
function logout() {
    logActivity(`Logout dari sistem`);
    
    // Clear session
    currentSession = {
        user: null,
        role: null,
        loginTime: null,
        lastActivity: null
    };
    
    // Reset form
    document.getElementById('loginForm').reset();
    
    // SECURITY: Disable scrolling and hide dashboard
    document.body.style.overflow = 'hidden';
    
    // Show notification
    showNotification('Anda telah logout. Sampai jumpa!', 'info');
    
    // Switch to login page
    setTimeout(() => {
        document.getElementById('dashboardPage').classList.remove('active');
        document.getElementById('loginPage').classList.add('active');
    }, 1000);
}

// ===== SECTION NAVIGATION =====
function showSection(sectionId) {
    // SECURITY: Check if user is logged in
    if (!currentSession.user) {
        showNotification('Silakan login terlebih dahulu!', 'error');
        return;
    }
    
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove active class from all menu items
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(sectionId).classList.add('active');
    
    // Add active class to clicked menu item
    event.target.closest('.menu-item').classList.add('active');
    
    // Log activity
    const sectionNames = {
        'overview': 'Dashboard Overview',
        'patients': 'Data Pasien',
        'medical-records': 'Rekam Medis',
        'security': 'Keamanan Sistem',
        'audit': 'Log Aktivitas'
    };
    
    logActivity(`Mengakses menu ${sectionNames[sectionId]}`);
}

// ===== NOTIFICATION SYSTEM =====
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existing = document.querySelector('.notification');
    if (existing) {
        existing.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
    };
    
    notification.innerHTML = `
        <span class="notification-icon">${icons[type]}</span>
        <span class="notification-message">${message}</span>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.2);
        display: flex;
        align-items: center;
        gap: 12px;
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
        font-family: 'Poppins', sans-serif;
        font-size: 14px;
        font-weight: 500;
        max-width: 400px;
    `;
    
    // Type-specific colors
    const colors = {
        success: '#10B981',
        error: '#EF4444',
        warning: '#F59E0B',
        info: '#3B82F6'
    };
    
    notification.style.borderLeft = `4px solid ${colors[type]}`;
    
    // Add to body
    document.body.appendChild(notification);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
    
    .notification-icon {
        font-size: 20px;
    }
    
    .notification-message {
        color: #374151;
    }
`;
document.head.appendChild(style);

// ===== UPDATE AUDIT TRAIL =====
function updateAuditTrail() {
    const auditContainer = document.querySelector('.audit-logs');
    if (!auditContainer) return;
    
    // Clear existing logs (keep demo data)
    // For demo purposes, we'll prepend new logs
    
    // Add new logs to the display
    activityLog.slice().reverse().forEach((log, index) => {
        if (index < 5) { // Show last 5 logs
            const logEntry = document.createElement('div');
            logEntry.className = 'log-entry';
            
            const statusClass = log.status === 'success' ? 'success' : 'failed';
            const statusIcon = log.status === 'success' ? '✅' : '❌';
            const statusText = log.status === 'success' ? 'Berhasil' : log.status === 'failed' ? 'Ditolak' : 'Warning';
            
            logEntry.innerHTML = `
                <div class="log-time">${log.timestamp}</div>
                <div class="log-user">${getRoleIcon(log.role)} ${log.user} (${getRoleDisplay(log.role)})</div>
                <div class="log-action">${log.action}</div>
                <div class="log-status ${statusClass}">${statusIcon} ${statusText}</div>
            `;
            
            // Insert at the beginning
            const firstChild = auditContainer.firstChild;
            if (firstChild) {
                auditContainer.insertBefore(logEntry, firstChild);
            } else {
                auditContainer.appendChild(logEntry);
            }
        }
    });
}

// ===== GET ROLE ICON =====
function getRoleIcon(role) {
    const icons = {
        'admin': '👨‍💼',
        'dokter': '👨‍⚕️'
    };
    return icons[role] || '👤';
}

// ===== VIEW PATIENT DETAIL (RESUME MEDIS) =====
function viewPatientDetail(patientId, patientName) {
    // SECURITY: Check if user is logged in
    if (!currentSession.user) {
        showNotification('Silakan login terlebih dahulu!', 'error');
        return;
    }
    
    logActivity(`Melihat detail pasien ${patientName} (${patientId})`);
    
    // Create modal for patient detail
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content patient-detail">
            <div class="modal-header">
                <h2>📋 Resume Medis Pasien</h2>
                <button class="btn-close" onclick="closeModal()">&times;</button>
            </div>
            <div class="modal-body">
                <div class="patient-info-header">
                    <h3>${patientName}</h3>
                    <span class="patient-id">ID: ${patientId}</span>
                </div>
                
                <div class="info-section">
                    <h4>Informasi Pribadi</h4>
                    <div class="info-grid">
                        <div class="info-item">
                            <span class="info-label">Nama Lengkap:</span>
                            <span class="info-value">${patientName}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">ID Pasien:</span>
                            <span class="info-value">${patientId}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">Tanggal Lahir:</span>
                            <span class="info-value">${patientId === 'P001' ? '15 Maret 1985 (39 tahun)' : patientId === 'P002' ? '22 Juli 1990 (34 tahun)' : '10 Desember 1978 (46 tahun)'}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">Jenis Kelamin:</span>
                            <span class="info-value">${patientId === 'P002' ? 'Perempuan' : 'Laki-laki'}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">Alamat:</span>
                            <span class="info-value">${patientId === 'P001' ? 'Jl. Sunter Agung, Jakarta Utara' : patientId === 'P002' ? 'Jl. Cakung Barat, Jakarta Timur' : 'Jl. Fatmawati, Jakarta Selatan'}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">No. Telepon:</span>
                            <span class="info-value">${patientId === 'P001' ? '0812-3456-7890' : patientId === 'P002' ? '0821-9876-5432' : '0813-5555-6666'}</span>
                        </div>
                    </div>
                </div>
                
                <div class="info-section">
                    <h4>Riwayat Kunjungan Terakhir</h4>
                    <div class="visit-history">
                        <div class="visit-item">
                            <div class="visit-date">20 Januari 2025</div>
                            <div class="visit-detail">
                                <p><strong>Keluhan:</strong> ${patientId === 'P001' ? 'Demam tinggi dan batuk berdahak' : patientId === 'P002' ? 'Sakit kepala hebat disertai mual' : 'Nyeri perut bagian atas setelah makan'}</p>
                                <p><strong>Diagnosis:</strong> ${patientId === 'P001' ? 'ISPA (Infeksi Saluran Pernapasan Atas)' : patientId === 'P002' ? 'Migrain dengan Aura' : 'Gastritis Akut'}</p>
                                <p><strong>Tindakan:</strong> ${patientId === 'P001' ? 'Pemberian antibiotik dan obat batuk' : patientId === 'P002' ? 'Terapi analgesik dan istirahat' : 'Terapi PPI dan diet'}</p>
                                <p><strong>Dokter:</strong> ${patientId === 'P001' ? 'Dr. Hasan Wijaya, Sp.PD' : patientId === 'P002' ? 'Dr. Sarah Amalia, Sp.S' : 'Dr. Ahmad Fauzi, Sp.PD'}</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="info-section">
                    <h4>Pemeriksaan Vital Signs</h4>
                    <div class="vital-signs">
                        <div class="vital-item">
                            <span class="vital-icon">❤️</span>
                            <span class="vital-label">Tekanan Darah</span>
                            <span class="vital-value">${patientId === 'P001' ? '120/80 mmHg' : patientId === 'P002' ? '110/70 mmHg' : '130/85 mmHg'}</span>
                        </div>
                        <div class="vital-item">
                            <span class="vital-icon">🌡️</span>
                            <span class="vital-label">Suhu Tubuh</span>
                            <span class="vital-value">${patientId === 'P001' ? '38.5°C' : patientId === 'P002' ? '36.8°C' : '37.2°C'}</span>
                        </div>
                        <div class="vital-item">
                            <span class="vital-icon">💓</span>
                            <span class="vital-label">Detak Jantung</span>
                            <span class="vital-value">${patientId === 'P001' ? '88 bpm' : patientId === 'P002' ? '72 bpm' : '78 bpm'}</span>
                        </div>
                        <div class="vital-item">
                            <span class="vital-icon">🫁</span>
                            <span class="vital-label">Respirasi</span>
                            <span class="vital-value">${patientId === 'P001' ? '22 x/menit' : patientId === 'P002' ? '18 x/menit' : '20 x/menit'}</span>
                        </div>
                    </div>
                </div>
                
                <div class="security-notice">
                    🔒 Data ini dienkripsi dan hanya dapat diakses oleh tenaga medis yang berwenang
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-secondary" onclick="closeModal()">Tutup</button>
                <button class="btn-primary" onclick="printPatientRecord('${patientId}')">🖨️ Cetak Resume</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';
}

// ===== EDIT PATIENT =====
function editPatient(patientId, patientName) {
    // SECURITY: Check if user is logged in
    if (!currentSession.user) {
        showNotification('Silakan login terlebih dahulu!', 'error');
        return;
    }
    
    logActivity(`Membuka form edit data pasien ${patientName} (${patientId})`);
    
    // Create modal for edit patient
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content edit-form">
            <div class="modal-header">
                <h2>✏️ Edit Data Pasien</h2>
                <button class="btn-close" onclick="closeModal()">&times;</button>
            </div>
            <div class="modal-body">
                <form id="editPatientForm" onsubmit="savePatientEdit(event, '${patientId}')">
                    <div class="form-row">
                        <div class="form-group">
                            <label>ID Pasien</label>
                            <input type="text" value="${patientId}" disabled>
                        </div>
                        <div class="form-group">
                            <label>Nama Lengkap <span class="required">*</span></label>
                            <input type="text" value="${patientName}" required>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>Tanggal Lahir <span class="required">*</span></label>
                            <input type="date" value="${patientId === 'P001' ? '1985-03-15' : patientId === 'P002' ? '1990-07-22' : '1978-12-10'}" required>
                        </div>
                        <div class="form-group">
                            <label>Jenis Kelamin <span class="required">*</span></label>
                            <select required>
                                <option value="L" ${patientId !== 'P002' ? 'selected' : ''}>Laki-laki</option>
                                <option value="P" ${patientId === 'P002' ? 'selected' : ''}>Perempuan</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label>Alamat <span class="required">*</span></label>
                        <textarea rows="3" required>${patientId === 'P001' ? 'Jl. Sunter Agung, Jakarta Utara' : patientId === 'P002' ? 'Jl. Cakung Barat, Jakarta Timur' : 'Jl. Fatmawati, Jakarta Selatan'}</textarea>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>No. Telepon <span class="required">*</span></label>
                            <input type="tel" value="${patientId === 'P001' ? '081234567890' : patientId === 'P002' ? '082198765432' : '081355556666'}" required>
                        </div>
                        <div class="form-group">
                            <label>Golongan Darah</label>
                            <select>
                                <option>A</option>
                                <option>B</option>
                                <option>AB</option>
                                <option selected>O</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="form-actions">
                        <button type="button" class="btn-secondary" onclick="closeModal()">Batal</button>
                        <button type="submit" class="btn-primary">💾 Simpan Perubahan</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';
}

// ===== SAVE PATIENT EDIT =====
function savePatientEdit(event, patientId) {
    event.preventDefault();
    
    logActivity(`Menyimpan perubahan data pasien ${patientId}`);
    showNotification('Data pasien berhasil diperbarui!', 'success');
    
    setTimeout(() => {
        closeModal();
    }, 1000);
}

// ===== VIEW MEDICAL RECORD DETAIL =====
function viewMedicalRecordDetail(recordId, patientName, patientId) {
    // SECURITY: Check if user is logged in
    if (!currentSession.user) {
        showNotification('Silakan login terlebih dahulu!', 'error');
        return;
    }
    
    logActivity(`Melihat detail rekam medis ${recordId} - ${patientName}`);
    
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content medical-record-detail">
            <div class="modal-header">
                <h2>📋 Detail Rekam Medis</h2>
                <button class="btn-close" onclick="closeModal()">&times;</button>
            </div>
            <div class="modal-body">
                <div class="record-info-header">
                    <div>
                        <h3>${patientName}</h3>
                        <span class="record-id">Rekam Medis: ${recordId} | Pasien: ${patientId}</span>
                    </div>
                    <span class="record-date-badge">20 Januari 2025</span>
                </div>
                
                <div class="info-section">
                    <h4>Anamnesis</h4>
                    <p><strong>Keluhan Utama:</strong></p>
                    <p>${recordId === 'RM001' ? 'Pasien datang dengan keluhan demam tinggi sejak 3 hari yang lalu disertai batuk berdahak berwarna kuning kehijauan. Pasien juga mengeluh nyeri tenggorokan dan hidung tersumbat.' : recordId === 'RM002' ? 'Pasien mengeluh sakit kepala hebat di sisi kanan kepala sejak pagi hari, disertai mual dan sensitif terhadap cahaya. Keluhan serupa pernah dialami sebelumnya.' : 'Pasien mengeluh nyeri perut bagian atas yang dirasakan setelah makan, terutama makanan pedas. Keluhan disertai mual dan kembung.'}</p>
                    
                    <p><strong>Riwayat Penyakit Sekarang:</strong></p>
                    <p>${recordId === 'RM001' ? 'Demam mulai meningkat H+2, batuk produktif, nafsu makan menurun, tidak ada sesak napas.' : recordId === 'RM002' ? 'Sakit kepala berdenyut, berlangsung 6 jam, diperberat dengan aktivitas fisik, berkurang dengan istirahat.' : 'Nyeri ulu hati muncul 2 jam setelah makan, nyeri seperti terbakar, tidak menjalar, berkurang dengan antasida.'}</p>
                </div>
                
                <div class="info-section">
                    <h4>Pemeriksaan Fisik</h4>
                    <div class="exam-grid">
                        <div class="exam-item">
                            <strong>Keadaan Umum:</strong> ${recordId === 'RM001' ? 'Tampak sakit sedang' : 'Kompos mentis, tampak kesakitan'}
                        </div>
                        <div class="exam-item">
                            <strong>Kesadaran:</strong> Kompos mentis (GCS 15)
                        </div>
                        <div class="exam-item">
                            <strong>Tekanan Darah:</strong> ${recordId === 'RM001' ? '120/80 mmHg' : recordId === 'RM002' ? '110/70 mmHg' : '130/85 mmHg'}
                        </div>
                        <div class="exam-item">
                            <strong>Nadi:</strong> ${recordId === 'RM001' ? '88 x/menit' : recordId === 'RM002' ? '72 x/menit' : '78 x/menit'}
                        </div>
                        <div class="exam-item">
                            <strong>Suhu:</strong> ${recordId === 'RM001' ? '38.5°C' : '36.8°C'}
                        </div>
                        <div class="exam-item">
                            <strong>Respirasi:</strong> ${recordId === 'RM001' ? '22 x/menit' : recordId === 'RM002' ? '18 x/menit' : '20 x/menit'}
                        </div>
                    </div>
                    
                    <p><strong>Pemeriksaan Khusus:</strong></p>
                    <p>${recordId === 'RM001' ? 'Tenggorokan hiperemis, tonsil T1-T1 tidak hiperemis, ronki basah kasar (+) pada lapang paru kanan' : recordId === 'RM002' ? 'Tidak ada kelainan neurologis fokal, refleks fisiologis normal, test provokasi (+) dengan cahaya terang' : 'Nyeri tekan epigastrium (+), tidak ada massa, bising usus normal, tidak ada hepatomegali'}</p>
                </div>
                
                <div class="info-section">
                    <h4>Diagnosis & Terapi</h4>
                    <p><strong>Diagnosis:</strong></p>
                    <p class="diagnosis-text">${recordId === 'RM001' ? 'ISPA (Infeksi Saluran Pernapasan Atas) + Bronkitis Akut' : recordId === 'RM002' ? 'Migrain dengan Aura' : 'Gastritis Akut'}</p>
                    
                    <p><strong>Tindakan & Terapi:</strong></p>
                    <ul class="therapy-list">
                        ${recordId === 'RM001' ? `
                            <li>Amoxicillin 500mg, 3x1 selama 5 hari</li>
                            <li>Paracetamol 500mg, 3x1 bila demam</li>
                            <li>OBH Sirup, 3x1 sendok makan</li>
                            <li>Vitamin C 1000mg, 1x1</li>
                        ` : recordId === 'RM002' ? `
                            <li>Ibuprofen 400mg, 3x1</li>
                            <li>Domperidone 10mg, 3x1 sebelum makan</li>
                            <li>Istirahat di ruangan gelap dan tenang</li>
                            <li>Hindari makanan pemicu (cokelat, kafein)</li>
                        ` : `
                            <li>Omeprazole 20mg, 2x1 sebelum makan</li>
                            <li>Sucralfat syrup, 3x1 sendok makan</li>
                            <li>Diet lunak, hindari makanan pedas dan asam</li>
                            <li>Makan teratur, porsi kecil tapi sering</li>
                        `}
                    </ul>
                    
                    <p><strong>Anjuran:</strong></p>
                    <p>${recordId === 'RM001' ? 'Istirahat cukup, minum air putih minimal 2 liter/hari, kontrol kembali bila keluhan tidak membaik dalam 3 hari atau timbul sesak napas.' : recordId === 'RM002' ? 'Istirahat teratur, kelola stres, identifikasi dan hindari faktor pemicu, kontrol bila serangan berulang atau makin sering.' : 'Makan teratur, hindari stress, stop merokok dan alkohol, kontrol 1 minggu atau bila keluhan memberat.'}</p>
                </div>
                
                <div class="info-section">
                    <h4>Informasi Dokter</h4>
                    <div class="doctor-info">
                        <p><strong>Dokter Pemeriksa:</strong> ${recordId === 'RM001' ? 'Dr. Hasan Wijaya, Sp.PD' : recordId === 'RM002' ? 'Dr. Sarah Amalia, Sp.S' : 'Dr. Ahmad Fauzi, Sp.PD'}</p>
                        <p><strong>Tanggal Pemeriksaan:</strong> 20 Januari 2025, 10:30 WIB</p>
                        <p><strong>Ruangan:</strong> Poli ${recordId === 'RM001' ? 'Penyakit Dalam' : recordId === 'RM002' ? 'Neurologi' : 'Penyakit Dalam'}</p>
                    </div>
                </div>
                
                <div class="security-notice">
                    🔒 Rekam medis ini bersifat rahasia dan dilindungi sesuai UU No. 29 Tahun 2004 tentang Praktik Kedokteran
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-secondary" onclick="closeModal()">Tutup</button>
                <button class="btn-primary" onclick="printMedicalRecord('${recordId}')">🖨️ Cetak Rekam Medis</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';
}

// ===== CLOSE MODAL =====
function closeModal() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) {
        modal.remove();
        document.body.style.overflow = 'auto';
    }
}

// ===== PRINT FUNCTIONS =====
function printPatientRecord(patientId) {
    logActivity(`Mencetak resume medis pasien ${patientId}`);
    showNotification('Resume medis sedang disiapkan untuk dicetak...', 'info');
    // In real app, this would trigger print dialog
}

function printMedicalRecord(recordId) {
    logActivity(`Mencetak rekam medis ${recordId}`);
    showNotification('Rekam medis sedang disiapkan untuk dicetak...', 'info');
    // In real app, this would trigger print dialog
}
function showAddPatientForm() {
    // SECURITY: Check if user is logged in
    if (!currentSession.user) {
        showNotification('Silakan login terlebih dahulu!', 'error');
        return;
    }
    
    logActivity('Membuka form tambah pasien baru');
    showNotification('Form tambah pasien akan segera dibuka', 'info');
    
    // In a real application, this would open a modal with a form
    // For demo purposes, we just show a notification
}

// ===== ADD MEDICAL RECORD FORM =====
function showAddRecordForm() {
    // SECURITY: Check if user is logged in
    if (!currentSession.user) {
        showNotification('Silakan login terlebih dahulu!', 'error');
        return;
    }
    
    logActivity('Membuka form tambah rekam medis');
    showNotification('Form tambah rekam medis akan segera dibuka', 'info');
}

// ===== ROLE-BASED ACCESS CONTROL =====
function checkAccess(requiredRole) {
    const roleHierarchy = {
        'admin': 2,
        'dokter': 1
    };
    
    const currentLevel = roleHierarchy[currentSession.role] || 0;
    const requiredLevel = roleHierarchy[requiredRole] || 0;
    
    if (currentLevel >= requiredLevel) {
        return true;
    } else {
        showNotification('Anda tidak memiliki akses untuk fitur ini!', 'error');
        logActivity(`Akses ditolak - Mencoba mengakses fitur yang memerlukan role ${requiredRole}`, 'failed');
        return false;
    }
}

// ===== DATA ENCRYPTION SIMULATION =====
function encryptData(data) {
    // Simple encryption simulation for demo
    logActivity('Data dienkripsi menggunakan AES-256');
    return btoa(JSON.stringify(data));
}

function decryptData(encryptedData) {
    // Simple decryption simulation for demo
    try {
        return JSON.parse(atob(encryptedData));
    } catch (e) {
        console.error('Decryption failed');
        return null;
    }
}

// ===== SECURITY MONITORING =====
function startSecurityMonitoring() {
    // Simulate security monitoring
    setInterval(() => {
        console.log('Security Check: System is secure');
        console.log('Active Session:', currentSession);
        console.log('Total Activity Logs:', activityLog.length);
    }, 60000); // Every minute
}

// ===== AUTO BACKUP SIMULATION =====
function startAutoBackup() {
    setInterval(() => {
        logActivity('Backup otomatis database berhasil dilakukan');
        console.log('Auto Backup: Database backed up successfully');
    }, 6 * 60 * 60 * 1000); // Every 6 hours
}

// ===== INITIALIZE APP =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('Sistem Rekam Medis Elektronik - RS Islam Jakarta Sukapura');
    console.log('Version: 1.0.0');
    console.log('Security Features: Enabled');
    
    // SECURITY: Force login page on load
    document.getElementById('loginPage').classList.add('active');
    document.getElementById('dashboardPage').classList.remove('active');
    
    // SECURITY: Prevent scrolling to dashboard without login
    document.body.style.overflow = 'hidden';
    
    // Start security monitoring
    startSecurityMonitoring();
    
    // Start auto backup
    startAutoBackup();
    
    // Initial activity log
    logActivity('Sistem dimulai', 'info');
    
    // Show welcome message
    console.log('%c🔒 Sistem Keamanan Aktif', 'color: green; font-size: 16px; font-weight: bold;');
    console.log('%c✅ Enkripsi Data: Aktif', 'color: blue; font-size: 12px;');
    console.log('%c✅ Audit Trail: Aktif', 'color: blue; font-size: 12px;');
    console.log('%c✅ Role-Based Access: Aktif', 'color: blue; font-size: 12px;');
    console.log('%c✅ Session Management: Aktif', 'color: blue; font-size: 12px;');
});

// ===== PREVENT UNAUTHORIZED ACCESS =====
window.addEventListener('beforeunload', function(e) {
    if (currentSession.user) {
        // Log logout activity
        logActivity('Browser ditutup - Auto logout');
    }
});

// ===== KEYBOARD SHORTCUTS =====
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + L: Focus on search
    if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
        e.preventDefault();
        const searchInput = document.querySelector('.search-bar input');
        if (searchInput) {
            searchInput.focus();
        }
    }
    
    // ESC: Clear search
    if (e.key === 'Escape') {
        const searchInput = document.querySelector('.search-bar input');
        if (searchInput) {
            searchInput.value = '';
        }
    }
});

// ===== DEMO DATA SIMULATION =====
// Simulate real-time updates
setInterval(() => {
    if (currentSession.user) {
        // Update stats randomly (for demo purposes)
        const statsElements = document.querySelectorAll('.stat-number');
        if (statsElements.length > 0 && Math.random() > 0.7) {
            // Occasionally update a random stat
            const randomStat = statsElements[Math.floor(Math.random() * statsElements.length)];
            const currentValue = parseInt(randomStat.textContent.replace(/,/g, ''));
            if (!isNaN(currentValue)) {
                const change = Math.random() > 0.5 ? 1 : -1;
                randomStat.textContent = (currentValue + change).toLocaleString();
            }
        }
    }
}, 10000); // Every 10 seconds

console.log('✅ Script loaded successfully');

// ===== FILTER AUDIT LOGS =====
function filterAuditLogs() {
    const filterType = document.getElementById('activityFilter').value;
    const filterDate = document.getElementById('dateFilter').value;
    
    logActivity(`Memfilter log aktivitas: ${filterType}`);
    
    if (filterType !== 'all') {
        showNotification(`Filter diterapkan: ${filterType}`, 'info');
    }
    
    if (filterDate) {
        showNotification(`Filter tanggal diterapkan: ${new Date(filterDate).toLocaleDateString('id-ID')}`, 'info');
    }
    
    // In real app, this would filter the audit logs display
}
