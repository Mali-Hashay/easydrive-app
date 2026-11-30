import React from 'react';
import styles from './FilterOptions.module.css';
import MultiSelectDropdown from '../ui/MultiSelectDropdown';

export default function FilterOptions(props)
{
    const { allCategories, categories, setCategories, transmission, setTransmission } = props;

    const transmissionOptions = [
        { value: 'all', label: 'הכל' },
        { value: 'automatic', label: 'אוטומטי' },
        { value: 'manual', label: 'ידני' },
    ];

    // before the user picks anything the state is '', which means "all"
    const currentTransmission = transmission || 'all';

    return (
        <div className={styles.filterRow}>
            <MultiSelectDropdown
                title="קטגוריות"
                options={allCategories || []}
                selectedOptions={categories}
                onChange={setCategories}
            />

            <div className={styles.segmented} role="group" aria-label="סוג גיר">
                {transmissionOptions.map((option) => {
                    const isActive = currentTransmission === option.value;
                    return (
                        <button
                            key={option.value}
                            type="button"
                            className={`${styles.segment} ${isActive ? styles.segmentActive : ''}`}
                            onClick={() => setTransmission(option.value)}
                            aria-pressed={isActive}
                        >
                            {option.label}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
