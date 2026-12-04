'use client';
import { useEffect, useState } from 'react';

export default function FlashAlert({ flash }) {
  const [visible, setVisible] = useState(!!flash);

  useEffect(() => {
    setVisible(!!flash);
    if (flash) {
      document.cookie = 'sr_flash=; Max-Age=0; path=/';
    }
  }, [flash]);

  if (!visible || !flash) return null;

  return (
    <div className={`alert alert-${flash.type} alert-dismissible fade show rounded-3 border-0 shadow-sm`} role="alert">
      {flash.msg}
      <button type="button" className="btn-close" onClick={() => setVisible(false)}></button>
    </div>
  );
}