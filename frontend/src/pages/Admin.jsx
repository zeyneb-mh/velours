import { useEffect, useState } from 'react';
import api from '../api/index.js';
import { useShop } from '../context/ShopContext.jsx';
import ProductImage, { sized } from '../components/ProductImage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { Link, Navigate } from 'react-router-dom';
import { money, TYPES, CATEGORIES } from '../utils/format.js';

const LOW_STOCK = 10; // seuil d'alerte du tableau de bord
const STATUSES = ['nouvelle', 'expédiée', 'livrée', 'annulée'];
const emptyProduct = { id: '', name: '', category: 'femme', type: 'sweater', price: '', oldPrice: null, stock: 10, isNew: true, colors: [{ name: '', hex: '#c8b59a', images: [] }], sizes: ['S', 'M', 'L'], description: '', _new: true };

/** Photo importée depuis l'ordinateur : réduite (800 px max) et convertie en JPEG pour rester légère. */
function readPhoto(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 800 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => reject(new Error('Image illisible : ' + file.name));
    img.src = URL.createObjectURL(file);
  });
}
const photosOf = (c) => [c.image, ...(c.images || [])].filter(Boolean);
const emptyPromo = { code: '', type: 'percent', value: 10, minTotal: 0, active: true, label: '' };

export default function Admin() {
  const { products, demo } = useShop();
  const { user, ready, isAdmin, logout } = useAuth();
  const [tab, setTab] = useState('dash');
  const [orders, setOrders] = useState([]);
  const [promos, setPromos] = useState([]);
  const [edit, setEdit] = useState(null); // produit en cours d'édition
  const [editPromo, setEditPromo] = useState(null);
  const [msg, setMsg] = useState('');

  const refresh = async () => {
    try { setOrders(await api.listOrders()); setPromos(await api.listPromos()); }
    catch (e) { setMsg('Lecture impossible : ' + e.message); }
  };
  useEffect(() => { if (isAdmin) refresh(); }, [isAdmin]);

  if (!ready) return <div className="wrap page-pad">Vérification des droits…</div>;
  if (!user && api.authEnabled) return <Navigate to="/connexion" state={{ from: '/admin' }} replace />;
  if (!isAdmin) {
    return <div className="wrap page-pad empty"><h1>Espace réservé</h1><p>{demo ? 'La base de données n\'est pas joignable dans cette vue.' : 'Cette page est réservée aux administrateurs de la boutique.'}</p><Link className="btn" to="/">Retour à la boutique</Link></div>;
  }

  const valid = orders.filter((o) => o.status !== 'annulée');
  const revenue = valid.reduce((s, o) => s + o.total, 0);
  const sold = {};
  valid.forEach((o) => o.items.forEach((i) => { sold[i.name] = (sold[i.name] || 0) + i.qty; }));
  const top = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const topMax = top[0]?.[1] || 1;

  const run = async (fn, ok) => { try { await fn(); setMsg(ok); await refresh(); } catch (e) { setMsg('Erreur : ' + e.message); } };

  const saveProduct = (e) => {
    e.preventDefault();
    const { _new, ...rest } = edit;
    const colors = edit.colors.filter((c) => c.name.trim()).map((c) => { const ph = photosOf(c); return { name: c.name.trim(), hex: c.hex, image: ph[0], images: ph.slice(1) }; });
    if (!colors.length) return setMsg('Ajoutez au moins une couleur.');
    if (!colors[0].image) return setMsg('Importez au moins une photo pour la première couleur.');
    const p = { ...rest, colors, image: colors[0].image, recolor: false, price: +edit.price, oldPrice: !_new && edit.oldPrice ? +edit.oldPrice : null, stock: +edit.stock };
    if (!p.id) p.id = p.name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const isNew = !products.some((x) => x.id === p.id);
    run(() => api.saveProduct(p, isNew), 'Produit enregistré.').then(() => setEdit(null));
  };
  const savePromo = (e) => {
    e.preventDefault();
    const p = { ...editPromo, code: editPromo.code.toUpperCase().trim(), value: +editPromo.value, minTotal: +editPromo.minTotal };
    const isNew = !promos.some((x) => x.code === p.code);
    run(() => api.savePromo(p, isNew), 'Code promo enregistré.').then(() => setEditPromo(null));
  };

  return (
    <div className="wrap page-pad admin">
      <div className="cat-h"><h1>Administration</h1>{api.authEnabled && <button className="link" onClick={logout}>Se déconnecter</button>}</div>
      <div className="tabs">
        {[['dash', 'Tableau de bord'], ['orders', `Commandes (${orders.length})`], ['products', `Produits (${products.length})`], ['promos', 'Codes promo']].map(([k, l]) => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setMsg(''); setEdit(null); }}>{l}</button>
        ))}
      </div>
      {msg && <p className="ok" onClick={() => setMsg('')}>{msg}</p>}

      {tab === 'dash' && (
        <>
          <div className="kpis">
            <div><span>Chiffre d'affaires</span><b>{money(revenue)}</b></div>
            <div><span>Commandes</span><b>{valid.length}</b></div>
            <div><span>Panier moyen</span><b>{money(valid.length ? revenue / valid.length : 0)}</b></div>
            <div><span>Articles en stock</span><b>{products.reduce((s, p) => s + (p.stock || 0), 0)}</b></div>
          </div>
          <h3>Meilleures ventes</h3>
          {top.length ? top.map(([n, q]) => (
            <div className="hbar" key={n}><span>{n}</span><div><i style={{ width: (q / topMax) * 100 + '%' }} /></div><b>{q}</b></div>
          )) : <p className="muted">Les ventes apparaîtront ici après les premières commandes.</p>}
          <h3>Stock faible <small className="muted">(10 pièces ou moins)</small></h3>
          {(() => {
            const low = products.filter((p) => p.stock <= LOW_STOCK).sort((a, b) => a.stock - b.stock);
            if (!low.length) return <p className="muted">Aucun article en stock faible.</p>;
            const restock = (p, n) => run(() => api.saveProduct({ ...p, stock: p.stock + n }, false), `${p.name} : +${n} pièces ajoutées au stock.`);
            return (
              <div className="scroll"><table className="tbl low-stock">
                <thead><tr><th></th><th>Article</th><th>Catégorie</th><th>Stock</th><th>Réassort</th></tr></thead>
                <tbody>{low.map((p) => (
                  <tr key={p.id}>
                    <td><ProductImage product={p} width={100} size={44} /></td>
                    <td>{p.name}</td><td>{p.category}</td>
                    <td><span className={p.stock === 0 ? 'stock-tag out' : 'stock-tag'}>{p.stock === 0 ? 'Rupture' : p.stock + ' pièce' + (p.stock > 1 ? 's' : '')}</span></td>
                    <td className="nowrap"><button className="link" onClick={() => restock(p, 10)}>+10</button> <button className="link" onClick={() => restock(p, 20)}>+20</button></td>
                  </tr>))}</tbody>
              </table></div>
            );
          })()}
        </>
      )}

      {tab === 'orders' && (orders.length ? (
        <div className="scroll"><table className="tbl">
          <thead><tr><th>N°</th><th>Date</th><th>Client</th><th>Articles</th><th>Total</th><th>Statut</th></tr></thead>
          <tbody>{orders.map((o) => (
            <tr key={o.number}>
              <td>{o.number}</td><td>{new Date(o.createdAt).toLocaleDateString('fr-TN')}</td>
              <td>{o.customer.name}<br /><small>{o.customer.city} · {o.customer.phone}</small></td>
              <td>{o.items.reduce((s, i) => s + i.qty, 0)}</td><td className="money">{money(o.total)}</td>
              <td><select value={o.status} onChange={(e) => run(() => api.updateOrderStatus(o.number, e.target.value), 'Statut mis à jour.')}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></td>
            </tr>))}</tbody>
        </table></div>
      ) : <p className="muted">Aucune commande pour le moment.</p>)}

      {tab === 'products' && (
        <>
          <button className="btn" onClick={() => { setEdit({ ...emptyProduct, colors: [{ name: '', hex: '#c8b59a', images: [] }] }); setMsg(''); }}>Ajouter un produit</button>
          {edit && (
            <form className="adm-form" onSubmit={saveProduct}>
              <div className="adm-preview">{photosOf(edit.colors[0] || {})[0] ? <img src={sized(photosOf(edit.colors[0])[0], 300)} alt="" /> : <span>Aucune photo</span>}</div>
              <div className="adm-fields">
                <h3>{edit._new ? 'Nouveau produit' : 'Modifier : ' + edit.name}</h3>
                <label className="field"><span>Nom</span><input required value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></label>
                <div className="two">
                  <label className="field"><span>Catégorie</span><select value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></label>
                  <label className="field"><span>Type</span><select value={edit.type} onChange={(e) => setEdit({ ...edit, type: e.target.value })}>{Object.entries(TYPES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
                </div>
                <div className={edit._new ? 'two' : 'three'}>
                  <label className="field"><span>Prix (DT)</span><input type="number" step="0.1" min="0" required value={edit.price} onChange={(e) => setEdit({ ...edit, price: e.target.value })} /></label>
                  {!edit._new && <label className="field"><span>Ancien prix (pour le mettre en soldes)</span><input type="number" step="0.1" min="0" value={edit.oldPrice ?? ''} onChange={(e) => setEdit({ ...edit, oldPrice: e.target.value || null })} /></label>}
                  <label className="field"><span>Stock</span><input type="number" min="0" value={edit.stock} onChange={(e) => setEdit({ ...edit, stock: e.target.value })} /></label>
                </div>
                <div className="field"><span>Couleurs et photos</span>
                  {edit.colors.map((c, i) => {
                    const setC = (patch) => setEdit({ ...edit, colors: edit.colors.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
                    const ph = photosOf(c);
                    const setPh = (list) => setC({ image: list[0], images: list.slice(1) });
                    const addFiles = async (files) => { try { setPh([...ph, ...(await Promise.all([...files].map(readPhoto)))]); } catch (er) { setMsg(er.message); } };
                    return (
                      <div className="color-row" key={i}>
                        <div className="color-head">
                          <input type="color" value={c.hex} onChange={(e) => setC({ hex: e.target.value })} aria-label="Teinte" />
                          <input placeholder="Nom de la couleur (ex. Camel)" value={c.name} onChange={(e) => setC({ name: e.target.value })} required={i === 0} />
                          {edit.colors.length > 1 && <button type="button" className="link red" onClick={() => setEdit({ ...edit, colors: edit.colors.filter((_, j) => j !== i) })}>Retirer</button>}
                        </div>
                        <div className="photo-list">
                          {ph.map((src, k) => (
                            <div className="photo-thumb" key={k}><img src={sized(src, 160)} alt="" />{k === 0 && <small>Principale</small>}
                              <button type="button" aria-label="Retirer la photo" onClick={() => setPh(ph.filter((_, m) => m !== k))}>×</button></div>
                          ))}
                          <label className="photo-add">+ Importer des photos<input type="file" accept="image/*" multiple onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} /></label>
                        </div>
                      </div>
                    );
                  })}
                  <button type="button" className="link" onClick={() => setEdit({ ...edit, colors: [...edit.colors, { name: '', hex: '#888888', images: [] }] })}>+ Ajouter une couleur</button>
                </div>
                <label className="field"><span>Tailles (séparées par des virgules)</span><input value={edit.sizes.join(', ')} onChange={(e) => setEdit({ ...edit, sizes: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })} /></label>
                <label className="field"><span>Description</span><textarea rows="3" value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></label>
                <label className="check-row"><input type="checkbox" checked={edit.isNew} onChange={(e) => setEdit({ ...edit, isNew: e.target.checked })} /> Nouveauté</label>
                <div className="row-btns"><button className="btn">Enregistrer</button><button type="button" className="btn outline" onClick={() => setEdit(null)}>Annuler</button></div>
              </div>
            </form>
          )}
          <div className="scroll"><table className="tbl">
            <thead><tr><th></th><th>Produit</th><th>Catégorie</th><th>Prix</th><th>Stock</th><th></th></tr></thead>
            <tbody>{products.map((p) => (
              <tr key={p.id}>
                <td><ProductImage product={p} width={100} size={44} /></td>
                <td>{p.name}</td><td>{p.category}</td><td className="money">{money(p.price)}</td><td>{p.stock}</td>
                <td className="nowrap"><button className="link" onClick={() => { setEdit({ ...p, colors: p.colors.map((c) => ({ ...c })) }); setMsg(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Modifier</button> <button className="link red" onClick={() => { setEdit(null); run(() => api.deleteProduct(p.id), 'Produit supprimé.'); }}>Supprimer</button></td>
              </tr>))}</tbody>
          </table></div>
        </>
      )}

      {tab === 'promos' && (
        <>
          <button className="btn" onClick={() => setEditPromo({ ...emptyPromo })}>Nouveau code promo</button>
          {editPromo && (
            <form className="adm-form" onSubmit={savePromo}>
              <div className="adm-fields">
                <div className="three">
                  <label className="field"><span>Code</span><input required value={editPromo.code} onChange={(e) => setEditPromo({ ...editPromo, code: e.target.value.toUpperCase() })} /></label>
                  <label className="field"><span>Type</span><select value={editPromo.type} onChange={(e) => setEditPromo({ ...editPromo, type: e.target.value })}><option value="percent">Pourcentage</option><option value="fixed">Montant fixe</option><option value="shipping">Livraison offerte</option></select></label>
                  <label className="field"><span>Valeur</span><input type="number" value={editPromo.value} onChange={(e) => setEditPromo({ ...editPromo, value: e.target.value })} /></label>
                </div>
                <div className="two">
                  <label className="field"><span>Minimum d'achat (DT)</span><input type="number" value={editPromo.minTotal} onChange={(e) => setEditPromo({ ...editPromo, minTotal: e.target.value })} /></label>
                  <label className="field"><span>Libellé</span><input value={editPromo.label} onChange={(e) => setEditPromo({ ...editPromo, label: e.target.value })} /></label>
                </div>
                <label className="check-row"><input type="checkbox" checked={editPromo.active} onChange={(e) => setEditPromo({ ...editPromo, active: e.target.checked })} /> Actif</label>
                <div className="row-btns"><button className="btn">Enregistrer</button><button type="button" className="btn outline" onClick={() => setEditPromo(null)}>Annuler</button></div>
              </div>
            </form>
          )}
          <div className="scroll"><table className="tbl">
            <thead><tr><th>Code</th><th>Remise</th><th>Minimum</th><th>Actif</th><th></th></tr></thead>
            <tbody>{promos.map((p) => (
              <tr key={p.code}>
                <td><b>{p.code}</b><br /><small>{p.label}</small></td>
                <td>{p.type === 'percent' ? `${p.value} %` : p.type === 'fixed' ? money(p.value) : 'Livraison'}</td>
                <td>{p.minTotal ? money(p.minTotal) : '—'}</td><td>{p.active ? 'Oui' : 'Non'}</td>
                <td className="nowrap"><button className="link" onClick={() => setEditPromo({ ...p })}>Modifier</button> <button className="link red" onClick={() => run(() => api.deletePromo(p.code), 'Code supprimé.')}>Supprimer</button></td>
              </tr>))}</tbody>
          </table></div>
        </>
      )}
    </div>
  );
}
