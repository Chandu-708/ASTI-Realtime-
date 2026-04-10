/*
 * Backend Connector — hooks into complaint submission to send email via backend.
 * Works in TWO modes:
 *   1. With server (npm start) → sends via Node.js backend to Gmail
 *   2. Without server (open HTML directly) → gracefully skips, EmailJS still works
 */
(function() {
    var _original = window.doSubmitComplaint;
    if (!_original) {
        console.warn('⚠️ Backend connector: doSubmitComplaint not found. Load this AFTER ASTI-ForgotPW.js');
        return;
    }

    window.doSubmitComplaint = function() {
        // Grab form values BEFORE original function clears them
        var nameEl  = document.getElementById('c-name');
        var emailEl = document.getElementById('c-email');
        var rollEl  = document.getElementById('c-roll');
        var deptEl  = document.getElementById('c-dept');
        var catEl   = document.getElementById('c-cat');
        var descEl  = document.getElementById('c-desc');

        var name  = nameEl  ? nameEl.value.trim()  : '';
        var email = emailEl ? emailEl.value.trim() : '';
        var roll  = rollEl  ? rollEl.value.trim()  : '';
        var dept  = deptEl  ? deptEl.value          : '';
        var cat   = catEl   ? catEl.value           : '';
        var desc  = descEl  ? descEl.value.trim()  : '';

        // Run original function first (does validation, saves to localStorage, sends EmailJS)
        _original();

        // Check if submission actually succeeded by looking at the success message
        var okEl = document.getElementById('c-ok');
        if (!okEl || okEl.style.display === 'none' || !okEl.textContent) {
            return; // Validation failed — don't send
        }

        // Extract ticket ID from success message
        var tid = '';
        var match = okEl.textContent.match(/CMP\d+/);
        if (match) tid = match[0];

        // Fallback: get from localStorage
        if (!tid) {
            try {
                var list = JSON.parse(localStorage.getItem('asti_complaints') || '[]');
                if (list.length > 0) tid = list[list.length - 1].ticketId || '';
            } catch(e) {}
        }

        if (!tid) return;

        var DEPT = {
            cse:'Computer Science & Engg.', ece:'Electronics & Comm. Engg.',
            eee:'Electrical & Electronics', mech:'Mechanical Engineering',
            civil:'Civil Engineering', admin:'Administration',
            library:'Library', hostel:'Hostel', other:'Other'
        };
        var CAT = {
            academic:'Academic Issues', infrastructure:'Infrastructure & Facilities',
            library:'Library Services', hostel:'Hostel & Accommodation',
            transport:'Transportation', canteen:'Canteen & Food Services',
            harassment:'Harassment / Ragging', admin:'Administrative Issues', other:'Other'
        };

        var payload = {
            ticket_id:   tid,
            date:        new Date().toLocaleDateString('en-IN', { year:'numeric', month:'short', day:'numeric' }),
            name:        name,
            email:       email,
            roll_no:     roll,
            department:  DEPT[dept] || dept,
            category:    CAT[cat]   || cat,
            description: desc
        };

        // Try to send to backend — if no server is running, silently fail (EmailJS still works)
        fetch('/api/send-complaint', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        })
        .then(function(r) {
            if (!r.ok) throw new Error('Server returned ' + r.status);
            return r.json();
        })
        .then(function(d) {
            if (d.success) {
                console.log('✅ Backend email sent for ' + tid);
                if (typeof window.setComplaintStatus === 'function') {
                    window.setComplaintStatus(tid, 'Received');
                }
            }
        })
        .catch(function() {
            // Silent fail — if no server running, EmailJS handles it
        });
    };

    console.log('🔗 Backend connector loaded.');
})();
