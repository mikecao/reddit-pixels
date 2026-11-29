import { useState } from 'react';
import Link from 'next/link';
import classNames from 'classnames';
import Icon from './Icon';
import { getExtension } from 'lib/utils';
import Message from 'assets/message.svg';
import User from 'assets/image-user.svg';
import Reddit from 'assets/reddit.svg';
import Image from 'assets/image.svg';
import Plus from 'assets/plus.svg';
import Expand from 'assets/expand.svg';
import Compress from 'assets/compress.svg';
import Home from 'assets/home.svg';
import SoundControl from './SoundControl';
import styles from './Links.module.css';

export default function Links({ item }) {
  const [show, setShow] = useState(true);
  const [fullscreen, setFullscreen] = useState(!!document.fullscreenElement);
  const { id, permalink, subreddit, author, src, type, hasAudio } = item;
  // Only Reddit's own videos say whether they have sound; assume other videos might
  const silent = hasAudio === false;

  const links = [
    [Message, `https://www.reddit.com/${permalink}`, 'comments'],
    [Reddit, `https://www.reddit.com/r/${subreddit}`, 'subreddit'],
    [User, `https://www.reddit.com/user/${author}`, 'user'],
    [Image, src, 'media'],
  ];

  function handleClick(e) {
    e.stopPropagation();
  }

  function handleShow(e) {
    e.preventDefault();
    e.stopPropagation();

    setShow(state => !state);
  }

  function handleFullscreen(e) {
    e.preventDefault();

    if (fullscreen) {
      document.exitFullscreen();
      setFullscreen(false);
    } else {
      document.documentElement.requestFullscreen();
      setFullscreen(true);
    }
  }

  return (
    <div className={styles.links}>
      {show &&
        links.map(([icon, url, title], i) => (
          <a
            key={i}
            href={url}
            target="_blank"
            rel="noreferrer"
            onClick={handleClick}
            download={`${id}${getExtension(url)}`}
            title={title}
          >
            <Icon icon={icon} />
          </a>
        ))}
      {type === 'video' && <SoundControl silent={silent} />}
      <a className={classNames(styles.button, { [styles.show]: show })} onClick={handleShow}>
        <Icon icon={Plus} />
      </a>
      {show && (
        <div className={styles.options}>
          {document.fullscreenEnabled && (
            <a onClick={handleFullscreen} title="fullscreen">
              <Icon icon={fullscreen ? Compress : Expand} />
            </a>
          )}
          <Link href="/" title="home">
            <Icon icon={Home} />
          </Link>
        </div>
      )}
    </div>
  );
}
