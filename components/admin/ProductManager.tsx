// Administra productos, secciones del catálogo y joyas destacadas
"use client";

import Image from "next/image";
import { uploadPresigned } from "@vercel/blob/client";
import {
  useActionState,
  useState,
  useEffect,
  useRef,
  useTransition,
  type ChangeEvent,
} from "react";
import {
  deleteCatalogSection,
  deleteProduct,
  saveHeroProductSelection,
  saveProduct,
  saveCatalogSection,
  type CatalogSectionActionState,
  type ProductActionState,
} from "@/app/(admin)/admin/actions";
import {
  PRODUCT_COLLECTIONS,
  HERO_PRODUCT_LIMIT,
  type Product,
  type ProductCollection,
} from "@/types/product";
import type { CatalogSection } from "@/lib/catalog";

const initialState: ProductActionState = { message: "", success: false };
const initialCatalogSectionState: CatalogSectionActionState = {
  message: "",
  success: false,
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 2,
  }).format(price);
}

function isPublicBlobUrl(value: string) {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".public.blob.vercel-storage.com")
    );
  } catch {
    return false;
  }
}

export default function ProductManager({
  products,
  catalogSections,
  heroProductIds,
}: {
  products: Product[];
  catalogSections: CatalogSection[];
  heroProductIds: string[];
}) {
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedCollection, setSelectedCollection] =
    useState<ProductCollection | null>(null);
  const [selectionPurpose, setSelectionPurpose] = useState<
    "delete" | "hero" | null
  >(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const [notice, setNotice] = useState<{
    id: number;
    success: boolean;
    message: string;
  } | null>(null);
  const [leaving, setLeaving] = useState(false);
  const selecting = selectionPurpose !== null;

  useEffect(() => {
    if (creating || editing) {
      editorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [creating, editing]);

  useEffect(() => {
    if (!notice) return;
    const hide = setTimeout(() => setLeaving(true), 3700);
    const clear = setTimeout(() => {
      setNotice(null);
      setLeaving(false);
    }, 4100);
    return () => {
      clearTimeout(hide);
      clearTimeout(clear);
    };
  }, [notice]);

  const visibleProducts = selectedCollection
    ? products.filter((product) => product.collection === selectedCollection)
    : products;

  function remove(id: string, name: string) {
    if (!window.confirm(`¿Quieres eliminar “${name}” de tu página?`)) return;
    setError("");
    startTransition(async () => {
      try {
        await deleteProduct(id);
        if (editing?.id === id) setEditing(null);
      } catch {
        setError("No se pudo eliminar el producto. Inténtalo de nuevo.");
      }
    });
  }

  function removeSelected() {
    const selectedProducts = products.filter((product) =>
      selectedIds.includes(product.id),
    );
    if (!selectedProducts.length) return;
    if (
      !window.confirm(
        `¿Quieres eliminar ${selectedProducts.length} ${
          selectedProducts.length === 1 ? "producto" : "productos"
        }?`,
      )
    ) {
      return;
    }

    setError("");
    startTransition(async () => {
      try {
        await Promise.all(selectedProducts.map(({ id }) => deleteProduct(id)));
        if (editing && selectedIds.includes(editing.id)) setEditing(null);
        setSelectedIds([]);
        setSelectionPurpose(null);
        setNotice({
          id: Date.now(),
          success: true,
          message: "Productos eliminados",
        });
      } catch {
        setError(
          "No se pudieron eliminar todos los productos. Inténtalo de nuevo.",
        );
      }
    });
  }

  function startSelecting(purpose: "delete" | "hero") {
    setSelectionPurpose(purpose);
    setSelectedIds(purpose === "hero" ? heroProductIds : []);
    setError("");
  }

  function toggleOne(id: string) {
    if (selectedIds.includes(id)) {
      setSelectedIds((current) => current.filter((item) => item !== id));
      setError("");
      return;
    }
    if (
      selectionPurpose === "hero" &&
      selectedIds.length >= HERO_PRODUCT_LIMIT
    ) {
      setError(
        `Puedes seleccionar hasta ${HERO_PRODUCT_LIMIT} joyas destacadas.`,
      );
      return;
    }
    setSelectedIds((current) => [...current, id]);
    setError("");
  }

  function toggleVisibleSelection() {
    const visibleIds = visibleProducts.map((product) => product.id);
    const allVisibleSelected = visibleIds.every((id) =>
      selectedIds.includes(id),
    );
    if (allVisibleSelected) {
      setSelectedIds((current) =>
        current.filter((id) => !visibleIds.includes(id)),
      );
      setError("");
      return;
    }

    const newIds = visibleIds.filter((id) => !selectedIds.includes(id));
    const remaining =
      selectionPurpose === "hero"
        ? HERO_PRODUCT_LIMIT - selectedIds.length
        : newIds.length;
    setSelectedIds([...selectedIds, ...newIds.slice(0, remaining)]);
    setError(
      newIds.length > remaining
        ? `Solo puedes seleccionar ${HERO_PRODUCT_LIMIT} joyas destacadas.`
        : "",
    );
  }

  function saveHeroSelection() {
    setError("");
    startTransition(async () => {
      try {
        await saveHeroProductSelection(selectedIds);
        setSelectionPurpose(null);
        setSelectedIds([]);
        setNotice({
          id: Date.now(),
          success: true,
          message: "Selección de joyas destacadas actualizada",
        });
      } catch {
        setError(
          "No se pudo guardar la selección de joyas destacadas. Inténtalo de nuevo.",
        );
      }
    });
  }

  return (
    <section>
      <style>{`
        @keyframes toast-in {
          from { opacity: 0; transform: translate(-50%, 12px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
        @keyframes toast-out {
          from { opacity: 1; transform: translate(-50%, 0); }
          to { opacity: 0; transform: translate(-50%, 8px); }
        }
        @keyframes toast-bar {
          from { transform: scaleX(1); }
          to { transform: scaleX(0); }
        }
        @keyframes editor-in {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .toast-in {
          animation: toast-in 0.3s ease-out forwards;
        }
        .toast-out {
          animation: toast-out 0.3s ease-in forwards;
        }
        .toast-bar {
          animation: toast-bar 3.7s linear forwards;
        }
        .editor-in {
          animation: editor-in 0.3s ease-out both;
        }
        @media (prefers-reduced-motion: reduce) {
          .toast-in, .toast-out, .toast-bar, .editor-in {
            animation-duration: 0.01ms;
          }
        }
      `}</style>

      {notice && (
        <div
          aria-live="polite"
          className={`fixed bottom-6 left-1/2 z-50 w-[min(92vw,22rem)] overflow-hidden px-5 py-4 text-center text-xs uppercase tracking-[0.15em] text-cream shadow-lg ${
            notice.success ? "bg-green-800" : "bg-red-800"
          } ${leaving ? "toast-out" : "toast-in"}`}
          key={notice.id}
          role="status"
        >
          {notice.message}
          <span className="toast-bar absolute bottom-0 left-0 h-[2px] w-full origin-left bg-cream/50" />
        </div>
      )}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-ink/50">
            {products.length} {products.length === 1 ? "producto" : "productos"}
          </p>
        </div>
        <button
          className="bg-ink px-5 py-3 text-[10px] uppercase tracking-[0.25em] text-cream transition-colors hover:bg-caramel"
          onClick={() => {
            setEditing(null);
            setCreating(true);
          }}
          type="button"
        >
          + Agregar producto
        </button>
      </div>

      {error && (
        <p aria-live="polite" className="mb-5 text-sm text-red-800">
          {error}
        </p>
      )}

      <div className="mb-8">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="mt-1 font-display text-3xl">Colecciones</h2>
          </div>
          <button
            aria-pressed={selectedCollection === null}
            className={`text-[10px] uppercase tracking-[0.2em] underline underline-offset-4 ${
              selectedCollection === null ? "text-caramel" : "text-ink/50"
            }`}
            onClick={() => setSelectedCollection(null)}
            type="button"
          >
            Todos los productos ({products.length})
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {PRODUCT_COLLECTIONS.map((collection) => {
            const count = products.filter(
              (product) => product.collection === collection.id,
            ).length;
            const selected = selectedCollection === collection.id;

            return (
              <button
                aria-pressed={selected}
                className={`flex items-center justify-between border px-4 py-4 text-left transition-colors ${
                  selected
                    ? "border-ink bg-ink text-cream"
                    : "border-ink/15 bg-white/30 hover:border-caramel"
                }`}
                key={collection.id}
                onClick={() => setSelectedCollection(collection.id)}
                type="button"
              >
                <span className="font-display text-xl">{collection.label}</span>
                <span className="text-xs opacity-60">{count}</span>
              </button>
            );
          })}
        </div>
      </div>
      <CatalogManager
        catalogSections={catalogSections}
        products={products}
        onNotice={(success, message) =>
          setNotice({ id: Date.now(), success, message })
        }
      />
      {(creating || editing) && (
        <div className="editor-in scroll-mt-6" ref={editorRef}>
          <ProductEditor
            key={editing?.id ?? "new-product"}
            product={editing}
            catalogSections={catalogSections}
            onResult={(success, message) =>
              setNotice({ id: Date.now(), success, message })
            }
            onClose={() => {
              setCreating(false);
              setEditing(null);
            }}
          />
        </div>
      )}

      {products.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          {selecting ? (
            <>
              <div className="flex items-center gap-5">
                <button
                  className="text-[10px] uppercase tracking-[0.15em] text-ink/70 underline underline-offset-4 disabled:opacity-40"
                  disabled={isPending || visibleProducts.length === 0}
                  onClick={toggleVisibleSelection}
                  type="button"
                >
                  {visibleProducts.length > 0 &&
                  visibleProducts.every((product) =>
                    selectedIds.includes(product.id),
                  )
                    ? "Deseleccionar todos"
                    : "Seleccionar todos"}
                </button>
                <span className="text-xs text-ink/50">
                  {selectionPurpose === "hero"
                    ? `${selectedIds.length} / ${HERO_PRODUCT_LIMIT} joyas seleccionadas`
                    : `${selectedIds.length} ${
                        selectedIds.length === 1
                          ? "seleccionado"
                          : "seleccionados"
                      }`}
                </span>
              </div>
              <div className="flex items-center gap-3">
                {selectionPurpose === "hero" ? (
                  <button
                    className="bg-ink px-4 py-2.5 text-[10px] uppercase tracking-[0.2em] text-cream transition-colors hover:bg-caramel disabled:cursor-not-allowed disabled:opacity-30"
                    disabled={
                      isPending || selectedIds.length !== HERO_PRODUCT_LIMIT
                    }
                    onClick={saveHeroSelection}
                    type="button"
                  >
                    {isPending ? "Guardando…" : "Guardar selección"}
                  </button>
                ) : (
                  <button
                    className="bg-red-800 px-4 py-2.5 text-[10px] uppercase tracking-[0.2em] text-cream transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-30"
                    disabled={isPending || selectedIds.length === 0}
                    onClick={removeSelected}
                    type="button"
                  >
                    {isPending ? "Eliminando…" : "Eliminar"}
                  </button>
                )}
                <button
                  className="px-3 py-2.5 text-[10px] uppercase tracking-[0.2em] text-ink/60 disabled:opacity-40"
                  disabled={isPending}
                  onClick={() => {
                    setSelectionPurpose(null);
                    setSelectedIds([]);
                    setError("");
                  }}
                  type="button"
                >
                  Cancelar
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-wrap gap-3">
              <button
                className="border border-ink/20 px-4 py-2.5 text-[10px] uppercase tracking-[0.2em] text-ink/70 transition-colors hover:border-ink hover:text-ink"
                onClick={() => startSelecting("delete")}
                type="button"
              >
                Seleccionar para eliminar
              </button>
              <button
                className="border border-caramel/50 px-4 py-2.5 text-[10px] uppercase tracking-[0.2em] text-caramel transition-colors hover:border-caramel"
                onClick={() => startSelecting("hero")}
                type="button"
              >
                Elegir 7 joyas destacadas
              </button>
            </div>
          )}
          {selectionPurpose === "hero" && (
            <p className="w-full text-xs text-ink/55">
              Selecciona las {HERO_PRODUCT_LIMIT} joyas que aparecerán
              destacadas en la portada.
            </p>
          )}
        </div>
      )}

      {products.length ? (
        visibleProducts.length ? (
          <ul className="grid grid-cols-[minmax(0,32rem)] gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleProducts.map((product) => (
              <li
                aria-checked={
                  selecting ? selectedIds.includes(product.id) : undefined
                }
                className={`border bg-white/30 p-4 transition-all duration-200 ${
                  selecting ? "cursor-pointer hover:border-ink/40" : ""
                } ${
                  selectedIds.includes(product.id)
                    ? "border-ink bg-white/60 shadow-md"
                    : "border-ink/10"
                }`}
                key={product.id}
                onClick={selecting ? () => toggleOne(product.id) : undefined}
                onKeyDown={
                  selecting
                    ? (event) => {
                        if (event.key === " " || event.key === "Enter") {
                          event.preventDefault();
                          toggleOne(product.id);
                        }
                      }
                    : undefined
                }
                role={selecting ? "checkbox" : undefined}
                tabIndex={selecting ? 0 : undefined}
              >
                <div
                  className={`relative mb-4 aspect-[4/3] overflow-hidden ${product.tone}`}
                >
                  {product.image && isPublicBlobUrl(product.image) ? (
                    <Image
                      alt={product.name}
                      className={`object-cover transition-transform duration-300 ${
                        selectedIds.includes(product.id) ? "scale-105" : ""
                      }`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      quality={90}
                      src={product.image}
                    />
                  ) : (
                    <span className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-ink/25" />
                  )}
                  {selecting && (
                    <span
                      className={`absolute right-3 top-3 z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 transition-all duration-200 ${
                        selectedIds.includes(product.id)
                          ? "scale-100 border-ink bg-ink text-cream"
                          : "scale-90 border-cream bg-ink/20 text-transparent"
                      }`}
                    >
                      <svg
                        aria-hidden="true"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="3"
                        viewBox="0 0 24 24"
                      >
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                  )}
                </div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-2xl">
                      {product.name}
                    </h2>
                    <p className="mt-1 text-sm text-caramel">
                      {formatPrice(product.price)} MXN
                    </p>
                    <p className="mt-1 text-xs text-ink/55">
                      {product.quantity}{" "}
                      {product.quantity === 1 ? "pieza" : "piezas"} disponibles
                    </p>
                    {product.catalogSectionId && (
                      <p className="mt-2 text-[9px] uppercase tracking-[0.15em] text-caramel">
                        {catalogSections.find(
                          (section) => section.id === product.catalogSectionId,
                        )?.name ?? "Sección del catálogo"}
                      </p>
                    )}
                  </div>
                  {!selecting && (
                    <div className="flex shrink-0 gap-3 text-[9px] uppercase tracking-[0.15em]">
                      <button
                        className="text-caramel underline underline-offset-4"
                        onClick={() => {
                          setCreating(false);
                          setEditing(product);
                        }}
                        type="button"
                      >
                        Editar
                      </button>
                      <button
                        className="text-ink/50 underline underline-offset-4 disabled:opacity-40"
                        disabled={isPending}
                        onClick={() => remove(product.id, product.name)}
                        type="button"
                      >
                        Eliminar
                      </button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="border border-dashed border-ink/20 px-6 py-16 text-center">
            <p className="font-display text-3xl">
              No hay productos en esta colección
            </p>
            <p className="mt-3 text-sm text-ink/60">
              Puedes asignarlos al editar cada producto.
            </p>
          </div>
        )
      ) : (
        !creating && (
          <div className="border border-dashed border-ink/20 px-6 py-16 text-center">
            <p className="font-display text-3xl">Todavía no hay productos</p>
            <p className="mt-3 text-sm text-ink/60">
              Agrega el primero para que aparezca en la página principal.
            </p>
          </div>
        )
      )}
    </section>
  );
}

function CatalogManager({
  catalogSections,
  products,
  onNotice,
}: {
  catalogSections: CatalogSection[];
  products: Product[];
  onNotice: (success: boolean, message: string) => void;
}) {
  const [editing, setEditing] = useState<CatalogSection | null>(null);
  const [creating, setCreating] = useState(false);
  const [state, formAction, pending] = useActionState(
    saveCatalogSection,
    initialCatalogSectionState,
  );
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const onNoticeRef = useRef(onNotice);

  useEffect(() => {
    onNoticeRef.current = onNotice;
  }, [onNotice]);

  useEffect(() => {
    if (!state.message) return;
    onNoticeRef.current(state.success, state.message);
    if (state.success) {
      const timeoutId = window.setTimeout(() => {
        setCreating(false);
        setEditing(null);
      }, 0);
      return () => window.clearTimeout(timeoutId);
    }
  }, [state]);

  async function removeSection(section: CatalogSection) {
    const count = products.filter(
      (product) => product.catalogSectionId === section.id,
    ).length;
    const detail =
      count > 0
        ? ` ${count === 1 ? "El producto asignado quedará" : `Los ${count} productos asignados quedarán`} sin sección.`
        : "";
    if (!window.confirm(`¿Quieres eliminar “${section.name}”?${detail}`))
      return;
    setDeletingId(section.id);
    try {
      await deleteCatalogSection(section.id);
      onNotice(true, "Sección eliminada.");
    } catch {
      onNotice(false, "No se pudo eliminar la sección.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="mb-12 border-t border-ink/15 pt-8">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 className="mt-1 font-display text-3xl">Catálogo</h2>
        </div>
        <button
          className="border border-ink/20 px-4 py-2.5 text-[10px] uppercase tracking-[0.2em] text-ink/70 transition-colors hover:border-ink hover:text-ink"
          onClick={() => {
            setEditing(null);
            setCreating(true);
          }}
          type="button"
        >
          + Agregar sección
        </button>
      </div>

      {(creating || editing) && (
        <form
          action={formAction}
          className="mb-5 flex flex-wrap items-end gap-3 border border-ink/15 bg-white/40 p-4"
        >
          <input name="id" type="hidden" value={editing?.id ?? ""} />
          <label className="min-w-64 flex-1 text-xs uppercase tracking-[0.15em]">
            Nombre de la sección
            <input
              className="mt-2 block w-full border-b border-ink/25 bg-transparent px-0 py-3 text-base normal-case tracking-normal outline-none focus:border-caramel"
              defaultValue={editing?.name ?? ""}
              key={editing?.id ?? "new-section"}
              maxLength={100}
              name="name"
              placeholder="Ej. Anillos, Colección novia"
              required
            />
          </label>
          <button
            className="bg-ink px-5 py-3 text-[10px] uppercase tracking-[0.2em] text-cream disabled:opacity-50"
            disabled={pending}
            type="submit"
          >
            {pending ? "Guardando…" : "Guardar"}
          </button>
          <button
            className="px-3 py-3 text-[10px] uppercase tracking-[0.2em] text-ink/60"
            onClick={() => {
              setCreating(false);
              setEditing(null);
            }}
            type="button"
          >
            Cancelar
          </button>
        </form>
      )}

      {catalogSections.length ? (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {catalogSections.map((section) => {
            const count = products.filter(
              (product) => product.catalogSectionId === section.id,
            ).length;
            return (
              <li
                className="flex items-center justify-between gap-3 border border-ink/10 bg-white/30 px-4 py-4"
                key={section.id}
              >
                <div>
                  <p className="font-display text-xl">{section.name}</p>
                  <p className="mt-1 text-xs text-ink/50">
                    {count} {count === 1 ? "producto" : "productos"}
                  </p>
                </div>
                <div className="flex gap-3 text-[9px] uppercase tracking-[0.15em]">
                  <button
                    className="text-caramel underline underline-offset-4"
                    onClick={() => {
                      setCreating(false);
                      setEditing(section);
                    }}
                    type="button"
                  >
                    Editar
                  </button>
                  <button
                    className="text-ink/50 underline underline-offset-4 disabled:opacity-40"
                    disabled={deletingId === section.id}
                    onClick={() => removeSection(section)}
                    type="button"
                  >
                    {deletingId === section.id ? "Eliminando…" : "Eliminar"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="border border-dashed border-ink/20 px-5 py-8 text-center text-xs uppercase tracking-[0.15em] text-ink/50">
          Aún no hay secciones de catálogo
        </p>
      )}
    </section>
  );
}

function ProductEditor({
  product,
  catalogSections,
  onClose,
  onResult,
}: {
  product: Product | null;
  catalogSections: CatalogSection[];
  onClose: () => void;
  onResult: (success: boolean, message: string) => void;
}) {
  const [state, formAction, pending] = useActionState(
    saveProduct,
    initialState,
  );
  const onCloseRef = useRef(onClose);
  const onResultRef = useRef(onResult);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  useEffect(() => {
    if (!state.message) return;
    onResultRef.current(state.success, state.message);
    if (state.success) onCloseRef.current();
  }, [state]);

  const [image, setImage] = useState(product?.image ?? "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  async function uploadImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setUploadError("Elige una imagen JPG, PNG o WebP.");
      event.currentTarget.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("La imagen debe pesar menos de 5 MB.");
      event.currentTarget.value = "";
      return;
    }

    setUploading(true);
    setUploadError("");
    try {
      const blob = await uploadPresigned(file.name, file, {
        access: "public",
        handleUploadUrl: "/api/upload",
      });
      if (!isPublicBlobUrl(blob.url)) {
        setUploadError(
          "El almacén Blob conectado es privado. El catálogo necesita un almacén público para mostrar las fotos.",
        );
        return;
      }
      setImage(blob.url);
    } catch {
      setUploadError("No se pudo subir la imagen. Inténtalo de nuevo.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <form
      action={formAction}
      className="mb-8 grid gap-8 border border-ink/15 bg-white/40 p-5 md:grid-cols-[1fr_0.8fr] md:p-8"
    >
      <div>
        <p className="mb-6 text-[10px] uppercase tracking-[0.3em] text-caramel">
          {product ? "Editar producto" : "Nuevo producto"}
        </p>
        <input name="id" type="hidden" value={product?.id ?? ""} />
        <input name="image" type="hidden" value={image} />
        <div className="space-y-5">
          <label className="block text-xs uppercase tracking-[0.15em]">
            Nombre del producto
            <input
              className="mt-2 block w-full border-b border-ink/25 bg-transparent px-0 py-3 text-base normal-case tracking-normal outline-none focus:border-caramel"
              defaultValue={product?.name ?? ""}
              maxLength={100}
              name="name"
              placeholder="Ej. Anillo Aura"
              required
            />
          </label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-xs uppercase tracking-[0.15em]">
              Precio (MXN)
              <input
                className="mt-2 block w-full border-b border-ink/25 bg-transparent px-0 py-3 text-base normal-case tracking-normal outline-none focus:border-caramel"
                min="0"
                name="price"
                placeholder="890"
                required
                step="0.01"
                type="number"
                defaultValue={product?.price ?? ""}
              />
            </label>
            <label className="block text-xs uppercase tracking-[0.15em]">
              Cantidad disponible
              <input
                className="mt-2 block w-full border-b border-ink/25 bg-transparent px-0 py-3 text-base normal-case tracking-normal outline-none focus:border-caramel"
                defaultValue={product?.quantity ?? 0}
                min="0"
                name="quantity"
                required
                step="1"
                type="number"
              />
            </label>
          </div>
          <label className="block text-xs uppercase tracking-[0.15em]">
            Descripción (opcional)
            <textarea
              className="mt-2 block w-full resize-y border-b border-ink/25 bg-transparent px-0 py-3 text-base normal-case tracking-normal outline-none focus:border-caramel"
              defaultValue={product?.description ?? ""}
              maxLength={500}
              name="description"
              rows={2}
            />
          </label>
          <label className="block text-xs uppercase tracking-[0.15em]">
            Colección (opcional)
            <select
              className="mt-2 block w-full border-b border-ink/25 bg-transparent px-0 py-3 text-base normal-case tracking-normal outline-none focus:border-caramel"
              defaultValue={product?.collection ?? ""}
              name="collection"
            >
              <option value="">Sin colección</option>
              {PRODUCT_COLLECTIONS.map((collection) => (
                <option key={collection.id} value={collection.id}>
                  {collection.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs uppercase tracking-[0.15em]">
            Sección del catálogo (opcional)
            <select
              className="mt-2 block w-full border-b border-ink/25 bg-transparent px-0 py-3 text-base normal-case tracking-normal outline-none focus:border-caramel"
              defaultValue={product?.catalogSectionId ?? ""}
              name="catalogSection"
            >
              <option value="">Sin sección</option>
              {catalogSections.map((section) => (
                <option key={section.id} value={section.id}>
                  {section.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div>
        <p className="mb-3 text-xs uppercase tracking-[0.15em]">
          Foto del producto
        </p>
        <label className="flex min-h-44 cursor-pointer flex-col items-center justify-center overflow-hidden border border-dashed border-ink/25 bg-cream/60 text-center transition-colors hover:border-caramel">
          {image && isPublicBlobUrl(image) ? (
            <span className="relative block aspect-[4/3] w-full">
              <Image
                alt="Vista previa del producto"
                className="object-cover"
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                quality={90}
                src={image}
              />
            </span>
          ) : image ? (
            <span className="px-6 py-10 text-sm text-red-800">
              Esta foto pertenece a un almacén privado y no puede mostrarse en
              el catálogo público.
            </span>
          ) : (
            <span className="px-6 py-10">
              <span className="block font-display text-2xl">
                Elegir una foto
              </span>
              <span className="mt-2 block text-xs text-ink/55">
                JPG, PNG o WebP · máximo 5 MB
              </span>
            </span>
          )}
          <input
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={uploading}
            onChange={uploadImage}
            type="file"
          />
        </label>
        {image && (
          <button
            className="mt-2 text-[10px] uppercase tracking-[0.2em] text-caramel underline underline-offset-4"
            onClick={() => setImage("")}
            type="button"
          >
            Quitar foto
          </button>
        )}
        {uploading && <p className="mt-3 text-sm">Subiendo imagen…</p>}
        {uploadError && (
          <p aria-live="polite" className="mt-3 text-sm text-red-800">
            {uploadError}
          </p>
        )}
        <div className="mt-7 flex flex-wrap gap-3">
          <button
            className="bg-ink px-5 py-3 text-[10px] uppercase tracking-[0.2em] text-cream transition-colors hover:bg-caramel disabled:cursor-wait disabled:opacity-50"
            disabled={pending || uploading}
            type="submit"
          >
            {pending ? "Guardando…" : "Guardar producto"}
          </button>
          <button
            className="px-4 py-3 text-[10px] uppercase tracking-[0.2em] text-ink/60"
            onClick={onClose}
            type="button"
          >
            Cancelar
          </button>
        </div>
      </div>
    </form>
  );
}
