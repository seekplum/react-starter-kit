/**
 * 调色盘需要覆盖的颜色
 */
export const colorPaletteOverride = {
    'text-icon/0': '#191b26',
    'text-icon/1': '#656f79',
    'primary-extended': '#877aef',
    'primary-bright': '#d1c8ff',
    'primary-brighter': '#f1eeff',
    'primary-highlight': '#f9f8fd',
    'secondary-hover': '#dedafc',
};

export enum VERIFY_CODE_TYPE {
    SELLER_LOGIN = 1, // 供销商登录
    BUYER_LOGIN = 2, // 分销商登录
    BUYER_BIND = 3, // 分销商绑定
}
