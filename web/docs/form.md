# Minimal Form

Required-only MVP. No error state, no async validation, flat field names.

Core concepts:

1. **FormInstance = the form.** Holds values, required keys, subscribers, `submit`. Passed down via context.
2. **External store, not React state.** `values` is a plain object in closure. Mutating it does not rerender anything by itself.
3. **Per-key subscription.** `emit(key)` notifies only subscribers of that key. `useSyncExternalStore` turns notification into rerender.
4. **Snapshots must be stable.** `getSnapshot` returns the stored value (or `undefined`) reference. Recreating objects each call causes infinite render loop.
5. **Field registration.** Mounted `FormItem` registers its `name` as required (or not), unregisters on unmount.
6. **Submit = validate + callback.** `submit()` checks required keys, then calls `onFinish({ ...values })`. DOM submit is only a trigger, never the data source.

---

## `form.ts`

```ts
import { createContext } from 'react'

// Core concept 1: FormInstance is the whole form.
// Values, required keys, subscribers, submit all live on this one object.
export interface FormInstance {
  get(key: string): any
  set(key: string, value: any): void
  subscribe(key: string, fn: () => void): () => void
  register(key: string, required: boolean): () => void
  submit(): void
  onFinish?: (values: Record<string, any>) => void
}

export function createForm(): FormInstance {
  // Core concept 2: external store. Plain closure object, not React state.
  const values: Record<string, any> = {}

  // Required keys registered by mounted FormItems.
  const required = new Set<string>()

  // Core concept 3: per-key subscriber sets.
  // key -> set of callbacks. Only emit(key) notifies this key's fields.
  const listeners = new Map<string, Set<() => void>>()

  const emit = (key: string) => listeners.get(key)?.forEach((fn) => fn())

  const api: FormInstance = {
    // Core concept 4: snapshot. Must return the stored value itself
    // (primitive or stable reference), never a freshly created object.
    get: (key) => values[key],

    set(key, value) {
      values[key] = value
      // Notify only this key's subscribers after writing.
      emit(key)
    },

    subscribe(key, fn) {
      let s = listeners.get(key)
      if (!s) {
        s = new Set()
        listeners.set(key, s)
      }
      s.add(fn)
      // Return cleanup for useSyncExternalStore / unmount.
      return () => {
        s!.delete(fn)
      }
    },

    // Core concept 5: registration. FormItem tells the form
    // "this key exists and is required or not". Cleanup removes it.
    register(key, isRequired) {
      if (isRequired) required.add(key)
      return () => {
        required.delete(key)
      }
    },

    // Core concept 6: submit is validation + callback.
    // No DOM reading, no FormData. Values come from the store.
    submit() {
      for (const key of required) {
        const v = values[key]
        // Missing required value: abort silently (MVP has no error state).
        if (v === undefined || v === null || v === '') return
      }
      // Copy so caller cannot mutate internal store by reference.
      api.onFinish?.({ ...values })
    },
  }

  return api
}

// Context carries the FormInstance object. Defined once at module level.
// Multiple forms = multiple Providers with different instances.
export const FormContext = createContext<FormInstance | null>(null)
```

---

## `Form.tsx`

```tsx
import {
  useContext,
  useEffect,
  useRef,
  useCallback,
  useSyncExternalStore,
  cloneElement,
  type ReactElement,
  type ReactNode,
} from 'react'

// Parent owns the instance. Created once via ref, stable across renders.
export function useForm(): [FormInstance] {
  const ref = useRef<FormInstance>()
  if (!ref.current) ref.current = createForm()
  return [ref.current]
}

export function Form({
  form,
  onFinish,
  children,
}: {
  form: FormInstance
  onFinish: (values: Record<string, any>) => void
  children: ReactNode
}) {
  // Latest callback wins on rerender, instance stays the same.
  form.onFinish = onFinish

  return (
    <FormContext.Provider value={form}>
      {/*
        Core concept 6 (DOM side): native submit only a trigger.
        preventDefault blocks page navigation, then delegate to form.submit().
        Enter key and submit buttons work, but data never comes from DOM.
      */}
      <form onSubmit={(e) => { e.preventDefault(); form.submit() }}>
        {children}
      </form>
    </FormContext.Provider>
  )
}

export function FormItem({
  name,
  required,
  children,
}: {
  name: string
  required?: boolean
  children: ReactElement
}) {
  const form = useContext(FormContext)!

  // Ref keeps latest required flag without re-registering every render.
  const requiredRef = useRef(required)
  requiredRef.current = required

  // Core concept 5: register on mount, unregister on unmount / name change.
  useEffect(
    () => form.register(name, !!requiredRef.current),
    [form, name]
  )

  // Core concept 3: subscribe to this key only.
  const subscribe = useCallback(
    (cb: () => void) => form.subscribe(name, cb),
    [form, name]
  )

  // Core concept 4: value is the snapshot; changes only when set(name, ...) fires.
  const value = useSyncExternalStore(subscribe, () => form.get(name))

  // Binding contract: child gets value + onChange.
  // One-way store -> input, event -> store set -> emit -> rerender this field.
  const child = cloneElement(children as ReactElement<any>, {
    value: value ?? '',
    onChange: (e: any) => form.set(name, e.target.value),
  })

  return child
}
```

---

## Usage

```tsx
function Page() {
  const [form] = useForm()

  return (
    <Form form={form} onFinish={(values) => api.save(values)}>
      <FormItem name="email" required>
        <input />
      </FormItem>

      <button type="button" onClick={() => form.submit()}>
        Save
      </button>
    </Form>
  )
}
```

## Data flow

```
typing    -> child onChange -> form.set(name, v) -> emit(name)
                                                      |
                                    only that FormItem's snapshot changes

click     -> form.submit() -> check required keys -> onFinish({ ...values })
Enter key -> <form> onSubmit -> preventDefault -> form.submit()
```

## Deliberately omitted

Errors, async rules, `setFieldsValue`, `resetFields`, nested name paths, `initialValues`, `onFinishFailed`, blur validation, `Form.List`.
