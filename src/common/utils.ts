export function sleep(second: number): Promise<string> {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve('');
        }, second * 1000);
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
