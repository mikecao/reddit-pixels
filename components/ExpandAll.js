'use client';

import { useEffect, useState } from 'react';
import Icon from 'components/Icon';
import ExpandIcon from 'assets/expand-all.svg';
import CollapseIcon from 'assets/collapse-all.svg';

// Opens or closes every <details> inside the element with id `target`
export default function ExpandAll({ target, className }) {
  const [allOpen, setAllOpen] = useState(true);

  useEffect(() => {
    const root = document.getElementById(target);

    if (!root) {
      return;
    }

    const update = () => setAllOpen(!root.querySelector('details:not([open])'));

    update();
    // toggle does not bubble, so listen in the capture phase
    root.addEventListener('toggle', update, true);

    return () => root.removeEventListener('toggle', update, true);
  }, [target]);

  const handleClick = () => {
    const open = !allOpen;

    document
      .getElementById(target)
      ?.querySelectorAll('details')
      .forEach(details => {
        details.open = open;
      });
  };

  const label = allOpen ? 'Collapse all' : 'Expand all';

  return (
    <button
      type="button"
      className={className}
      onClick={handleClick}
      aria-controls={target}
      aria-label={label}
      title={label}
    >
      <Icon icon={allOpen ? CollapseIcon : ExpandIcon} size={12} />
    </button>
  );
}
