import styles from './Icon.module.css';

export default function Icon({ icon: Component, label, size }) {
  return (
    <span className={styles.icon}>
      <Component style={size ? { width: size, height: size } : undefined} />
      {label && <span className={styles.label}>{label}</span>}
    </span>
  );
}
