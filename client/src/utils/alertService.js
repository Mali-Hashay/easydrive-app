import dayjs from 'dayjs';
import Swal from 'sweetalert2';
import './alertService.css';
const Toast = Swal.mixin({
    toast: true,
    position: 'top',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    customClass: { timerProgressBar: 'alertToastProgress' },
});

export const alertService = {
    success: (message = 'הפעולה בוצעה בהצלחה!') => {
        Toast.fire({
            icon: 'success',
            iconColor: '#1a1a1a',
            title: message,
        });
    },
    errorToast: (message = 'התרחשה שגיאה.') => {
        Toast.fire({
            icon: 'error',
            iconColor: '#dc3545',
            title: message,
        });
    },
    error: (message = 'התרחשה שגיאה במערכת.') => {
        Swal.fire({
            title: 'שגיאה',
            text: message,
            icon: 'error',
            iconColor: '#dc3545',
            confirmButtonText: 'הבנתי',
            buttonsStyling: false,
            customClass: { confirmButton: 'alertButton alertDanger' },
        });
    },
    confirm: async (title = 'האם אתה בטוח?', text = '', isDanger = true) => {
        const result = await Swal.fire({
            title,
            text,
            icon: 'warning',
            iconColor: isDanger ? '#dc3545' : 'var(--color-brand)',
            showCancelButton: true,
            buttonsStyling: false,
            customClass: {
                confirmButton: isDanger ? 'alertButton alertDanger' : 'alertButton alertConfirm',
                cancelButton: 'alertButton alertCancel',
            },
            confirmButtonText: 'המשך',
            cancelButtonText: 'ביטול',
        });

        return result.isConfirmed;
    },
    // needs a click to close, unlike the toast which just disappears
    successModal: async (title = '!הפעולה! התבצעה בהצלחה', text = '') => {
        const result = await Swal.fire({
            title,
            text,
            icon: 'success',
            iconColor: '#1a1a1a',
            confirmButtonText: 'הבנתי, תודה',
            buttonsStyling: false,
            customClass: { confirmButton: 'alertButton alertConfirm' },
        });
        return result.isConfirmed;
    },
};