import Link from 'next/link';
import Icon from 'components/Icon';
import ExpandAll from 'components/ExpandAll';
import ArrowLeft from 'assets/arrow-left.svg';
import ArrowRight from 'assets/arrow-right.svg';
import styles from './Subreddits.module.css';

function getSubreddits(items) {
  return items.flatMap(item => (typeof item === 'string' ? [item] : getSubreddits(item.items)));
}

function getCombinedHref(items) {
  const direct = items.filter(item => typeof item === 'string');
  const subs = direct.length ? direct : getSubreddits(items);

  return `/r/${subs
    .map(sub => sub.toLowerCase().replace('/r/', ''))
    .sort()
    .join('+')}`;
}

function Branch({ category, items }) {
  const count = getSubreddits(items).length;

  return (
    <details className={styles.branch} open>
      <summary className={styles.summary}>
        <span className={styles.name}>{category}</span>
        <span className={styles.count}>{count}</span>
        <Link
          href={getCombinedHref(items)}
          className={styles.combined}
          title={`View ${category} combined`}
          aria-label={`View ${category} combined`}
        >
          <Icon icon={ArrowRight} size={14} />
        </Link>
      </summary>
      <ul className={styles.tree}>
        {items.map((item, index) => (
          <li key={`${typeof item === 'string' ? item : item.category}-${index}`}>
            {typeof item === 'string' ? <Link href={item}>{item}</Link> : <Branch {...item} />}
          </li>
        ))}
      </ul>
    </details>
  );
}

export default function Subreddits({ list }) {
  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <Link href="/" className={styles.home}>
          <Icon icon={ArrowLeft} label="Home" size={12} />
        </Link>
        <ExpandAll target="subreddit-tree" className={styles.toggle} />
      </div>
      <div id="subreddit-tree" className={styles.root}>
        {list.map((item, index) => (
          <Branch key={`${item.category}-${index}`} {...item} />
        ))}
      </div>
    </div>
  );
}
