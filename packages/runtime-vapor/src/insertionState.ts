import { isHydrating } from './dom/hydration'
export type ChildItem = ChildNode & {
  // logical index, used during hydration to locate the node
  $idx: number
}

export type InsertionParent = ParentNode & {
  // cache the first child for potential consecutive prepends
  $fc?: Node | null

  // last located logical child
  $llc?: Node | null
}
export let insertionParent: InsertionParent | undefined
export let insertionAnchor: Node | 0 | undefined | null
// logical index for hydration
export let insertionIndex: number | undefined

/**
 * This function is called before a block type that requires insertion
 * (component, slot outlet, if, for) is created. The state is used for actual
 * insertion on client-side render, and used for node adoption during hydration.
 */
export function setInsertionState(
  parent: ParentNode & { $fc?: Node | null },
  anchor?: Node | 0 | null,
  logicalIndex: number | undefined | true = anchor === 0 ? 0 : undefined,
): void {
  // Compiler output in the wild passes `true` here to mean "insert at the
  // front of parent" — the same thing this function already expresses as the
  // `anchor === 0` sentinel. Without this, `true` is taken as a logical index
  // and `anchor: null` means "no anchor", so a block that should be inserted
  // before the parent's existing static children is appended after them
  // instead. A `v-for` followed by a static sibling then renders the loop
  // *after* that sibling, i.e. the document comes out in the wrong order.
  if (logicalIndex === true) {
    anchor = 0
    logicalIndex = 0
  }

  insertionParent = parent
  insertionIndex = logicalIndex

  if (anchor !== undefined) {
    if (isHydrating) {
      // hydration uses logicalIndex, not anchor
      insertionAnchor = undefined
    } else {
      insertionAnchor = anchor
      if (anchor === 0 && !parent.$fc) {
        parent.$fc = parent.firstChild
      }
    }
  } else {
    insertionAnchor = undefined
  }
}

export function resetInsertionState(): void {
  insertionParent = insertionAnchor = insertionIndex = undefined
}
