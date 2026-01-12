export function getChangedFields<T extends Record<string, any>>(
    original: T,
    updated: Partial<T>
  ): Partial<T> {
    const changed: Partial<T> = {};
    
    Object.keys(updated).forEach(key => {
        if (updated[key] !== original[key]) {
            changed[key as keyof T] = updated[key];
        }
    });
    
    return changed;
}