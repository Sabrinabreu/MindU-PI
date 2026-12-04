import { useEffect, useState } from 'react';
import { buscarImagem, getFotoUrl } from '../api';

/** Resolve URLs públicas diretamente e busca imagens privadas com Bearer token. */
export function useFotoPerfil(usuario) {
  const [src, setSrc] = useState('');

  useEffect(() => {
    let ativo = true;
    let urlTemporaria = '';
    setSrc('');
    if (!usuario?.id || !usuario?.tipo) return undefined;

    const url = getFotoUrl(usuario.id, usuario.tipo);
    if (!url) {
      setSrc(usuario.foto || '');
      return undefined;
    }
    if (usuario.tipo !== 'EMPRESA') {
      setSrc(url);
      return undefined;
    }

    buscarImagem(new URL(url).pathname)
      .then((blob) => {
        if (!ativo) return;
        urlTemporaria = URL.createObjectURL(blob);
        setSrc(urlTemporaria);
      })
      .catch(() => {
        if (ativo) setSrc('');
      });

    return () => {
      ativo = false;
      if (urlTemporaria) URL.revokeObjectURL(urlTemporaria);
    };
  }, [usuario?.id, usuario?.tipo, usuario?.foto]);

  return src;
}
