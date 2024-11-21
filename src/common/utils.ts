export function sleep(millisecond: number): Promise<void> {
    return new Promise((resolve) => {
        setTimeout(resolve, millisecond);
    });
}

export const updateLocationParams = (params: Record<string, string | number>) => {
    const url = new URL(window.location.href);
    Object.entries(params).forEach(([key, value]) => {
        url.searchParams.set(key, typeof value === 'string' ? value : value.toString());
    });
    history.replaceState({}, '', url as unknown as string);
};

export const getLocationParam = (key: string, href?: string) => {
    const url = new URL(href || location.href);
    return url.searchParams.get(key) || '';
};

export const groupArray = <T>(arr: T[], size: number) => {
    return Array.from({ length: Math.ceil(arr.length / size) }, (_, row) =>
        arr.slice(row * size, (row + 1) * size),
    );
};

export const generateArray = (n: number, defaultVal?: number | null): number[] => {
    return Array.from({ length: n }, (_, i) => (defaultVal == null ? i + 1 : defaultVal));
};

export const shuffle = (candidates: any[]): any[] => {
    const res = [];
    while (candidates.length > 0) {
        const random = Math.floor(Math.random() * candidates.length);
        res.push(candidates[random]);
        candidates.splice(random, 1);
    }
    return res;
};
