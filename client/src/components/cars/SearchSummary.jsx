import dayjs from "dayjs";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import styles from "./SearchSummary.module.css";
import { calculateTotalDays } from "../../utils/dateUtils";

export default function SearchSummary() {
    const navigate = useNavigate();
    const { pickupDate, pickupTime, returnDate, returnTime } = useSelector(
        (state) => state.rentalFlow.searchParams || {}
    );

    const formatDate = (date) => {
        const parsedDate = dayjs(date);
        return parsedDate.isValid()? parsedDate.format('DD/MM/YYYY') : 'לא נבחר תאריך';
    };

    let totalDays = 0;
    if (pickupDate && pickupTime && returnDate && returnTime)
        totalDays = calculateTotalDays(pickupDate, pickupTime, returnDate, returnTime);

    return (
        <button
            type="button"
            className={styles.summaryPill}
            onClick={() => navigate('/search')}
            title="עריכת תאריכי החיפוש"
        >
            <span className={styles.value}>{formatDate(pickupDate)} {pickupTime || ''}</span>
            <span className={styles.arrow}>←</span>
            <span className={styles.value}>{formatDate(returnDate)} {returnTime || ''}</span>

            {totalDays > 0 && (
                <span className={styles.days}>· {totalDays} ימים</span>
            )}

            <EditOutlinedIcon className={styles.editIcon} />
        </button>
    );
}
