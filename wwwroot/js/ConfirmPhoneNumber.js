function setupPhoneForm() {
    const phoneForm = document.getElementById('phoneForm');
    phoneForm.addEventListener('submit', handlePhoneSubmit);
}

function setupCodeForm() {
    const codeForm = document.getElementById('codeForm');
    codeForm.addEventListener('submit', handleCodeSubmit);
    setupOtpInputs();
}

function normalizeDigits(value) {
    return String(value || '')
        .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 0x06f0))
        .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x0660))
        .replace(/\D/g, '');
}

function setupOtpInputs() {
    const fields = Array.from(document.querySelectorAll('.otp-digit'));
    if (!fields.length) return;

    const syncCode = () => {
        document.getElementById('Code').value = fields.map(field => field.value).join('');
        fields.forEach(field => field.classList.toggle('filled', field.value.length > 0));
    };

    fields.forEach((field, index) => {
        field.addEventListener('input', () => {
            const digits = normalizeDigits(field.value);
            let nextIndex = index;
            if (digits.length > 1) {
                const enteredDigits = digits.split('').slice(0, fields.length - index);
                enteredDigits.forEach((digit, offset) => {
                    fields[index + offset].value = digit;
                });
                nextIndex = Math.min(index + enteredDigits.length, fields.length - 1);
            } else {
                field.value = digits;
                if (digits && index < fields.length - 1) nextIndex = index + 1;
            }
            syncCode();
            if (digits) fields[nextIndex].focus();
        });

        field.addEventListener('keydown', event => {
            if (event.key === 'Backspace' && !field.value && index > 0) fields[index - 1].focus();
            else if (event.key === 'ArrowLeft' && index > 0) fields[index - 1].focus();
            else if (event.key === 'ArrowRight' && index < fields.length - 1) fields[index + 1].focus();
        });

        field.addEventListener('paste', event => {
            event.preventDefault();
            const digits = normalizeDigits(event.clipboardData.getData('text')).slice(0, fields.length - index);
            digits.split('').forEach((digit, offset) => { fields[index + offset].value = digit; });
            syncCode();
            fields[Math.min(index + digits.length, fields.length - 1)].focus();
        });
    });
}

function handlePhoneSubmit(event) {
    event.preventDefault();

    const phoneInput = document.getElementById('UserName');
    const phoneError = document.getElementById('phoneError');
    const phoneValue = normalizeDigits(phoneInput.value);
    const regex = /^09\d{9}$/;

    if (!regex.test(phoneValue)) {
        phoneError.style.display = 'block';
        return;
    }

    phoneError.style.display = 'none';
    phoneInput.value = phoneValue;

    sendVerificationCode(phoneValue);
}

function sendVerificationCode(phoneValue) {
    const purpose = document.getElementById('otpPurpose')?.value || 'first-login';
    fetch('/SendCode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ PhoneNumber: phoneValue, Purpose: purpose })
    })
        .then(response => response.json())
        .then(data => {
            if (!data.success) {
                return Swal.fire({ title: "خطا!", text: data.message, icon: "error", confirmButtonText: "باشه" });
            }

            Swal.fire({ title: "موفق!", text: data.message, icon: "success", confirmButtonText: "باشه" });

            toggleForms(true);
            startTimer(120); // 2 دقیقه
        })
        .catch(error => {
            console.error('Error:', error);
            Swal.fire({ title: "خطا!", text: "درخواست ارسال نشد؛ ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.", icon: "error", confirmButtonText: "باشه" });
        });
}
function ResendVerificationCode() {
    fetch('/ReSendCode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        
    })
        .then(response => response.json())
        .then(data => {
            if (!data.success) {
                return Swal.fire({ title: "خطا!", text: data.message, icon: "error", confirmButtonText: "باشه" });
            }

            Swal.fire({ title: "موفق!", text: data.message, icon: "success", confirmButtonText: "باشه" });

            toggleForms(true);
            startTimer(120); // 2 دقیقه
        })
        .catch(error => {
            console.error('Error:', error);
            Swal.fire({ title: "خطا!", text: "درخواست ارسال نشد؛ ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.", icon: "error", confirmButtonText: "باشه" });
        });
}

function handleCodeSubmit(event) {
    event.preventDefault();

    const codeInput = document.getElementById('Code');
    const fields = Array.from(document.querySelectorAll('.otp-digit'));
    const codeValue = fields.map(field => normalizeDigits(field.value).slice(0, 1)).join('');
    codeInput.value = codeValue;
    if (!/^\d{4}$/.test(codeValue)) {
        Swal.fire({ title: "کد ناقص است", text: "هر چهار رقم کد تایید را وارد کنید.", icon: "info", confirmButtonText: "باشه" });
        return;
    }
    const urlParam = new URLSearchParams(window.location.search).get('ReturnUrl');
    const returnUrl =
        urlParam && !urlParam.toLowerCase().startsWith("/admin")
            ? urlParam
            : "/UserPanel/UserDiet/MyDiet";
    fetch('/Smslogin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ SendCode: codeValue, ReturnUrl: returnUrl })    })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
           
                Swal.fire({
                    title: "موفق!",
                    text: data.message,
                    icon: "success",
                    confirmButtonText: "باشه"
                }).then(() => {
                    mergeGuestCartToServer()
                    .then(() => {
                        window.location.href = data.redirectUrl;
                    })
                    .catch(err => {
                        console.error('خطا در ادغام سبد:', err);
                        window.location.href = data.redirectUrl; // حتی با خطا هم ریدایرکت
                    });
                });
            } else {
                Swal.fire({ title: "خطا!", text: data.message, icon: "error", confirmButtonText: "باشه" });
            }
        })
        .catch(error => {
            console.error('Error:', error);
            Swal.fire({ title: "خطا!", text: "درخواست ارسال نشد؛ ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.", icon: "error", confirmButtonText: "باشه" });
        });
}

function toggleForms(showCodeForm) {
    const phoneForm = document.getElementById('phoneForm');
    const codeForm = document.getElementById('codeForm');

    phoneForm.classList.toggle('hidden', showCodeForm);
    codeForm.classList.toggle('hidden', !showCodeForm);
    const description = document.getElementById('loginDescription');
    if (description) {
        description.textContent = showCodeForm
            ? 'کد ورود را در چهار خانه وارد کنید. می‌توانید کد پیامک‌شده را هم یک‌جا جای‌گذاری کنید.'
            : 'شماره موبایلتان را وارد کنید تا کد ورود برایتان پیامک شود.';
    }
    if (showCodeForm) setTimeout(() => document.querySelector('.otp-digit')?.focus(), 50);
}

function startTimer(duration) {
    const link = document.getElementById("Resend");
    const timeLeftElement = document.getElementById('timeLeft');

    let timer = duration;
    link.style.pointerEvents = "none";
    link.style.opacity = "0.5";

    const timerInterval = setInterval(() => {
        const minutes = String(Math.floor(timer / 60)).padStart(2, '0');
        const seconds = String(timer % 60).padStart(2, '0');
        timeLeftElement.textContent = `${minutes}:${seconds}`;

        if (--timer < 0) {
            clearInterval(timerInterval);
            Swal.fire({ title: "خطا!", text: "زمان کد تایید به پایان رسیده است", icon: "error", confirmButtonText: "باشه" });
            link.style.pointerEvents = "auto";
            link.style.opacity = "1";
        }
    }, 1000);
}

// افزودن رویداد کلیک روی لینک ارسال مجدد
document.getElementById('Resend').addEventListener('click', function (e) {
    e.preventDefault();

   

    ResendVerificationCode();
});
