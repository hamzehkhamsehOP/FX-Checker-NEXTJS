'use client';

import Image from 'next/image';
import { useState } from 'react';
import styles from './Flag.module.css';

export default function Flag({ code, size = 20 }) {
  const [failedCode, setFailedCode] = useState(null);
  const src = `https://flagcdn.com/${code.slice(0, 2).toLowerCase()}.svg`;

  if (failedCode === code) {
    return (
      <span className={styles.fallback} style={{ width: size, height: size, fontSize: size * 0.5 }}>
        {code.charAt(0)}
      </span>
    );
  }

  return (
    <Image
      className={styles.flag}
      src={src}
      alt=""
      width={size}
      height={size}
      unoptimized
      onError={() => setFailedCode(code)}
    />
  );
}
