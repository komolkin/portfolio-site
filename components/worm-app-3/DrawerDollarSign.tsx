import styles from "./DrawerDollarSign.module.css";

export function DrawerDollarSign() {
  return <span className={styles.sign}>$</span>;
}

export function DrawerDollarAmount({ value }: { value: string }) {
  const symbolIndex = value.indexOf("$");
  if (symbolIndex === -1) return value;

  return <>{value.slice(0, symbolIndex)}<DrawerDollarSign />{value.slice(symbolIndex + 1)}</>;
}
