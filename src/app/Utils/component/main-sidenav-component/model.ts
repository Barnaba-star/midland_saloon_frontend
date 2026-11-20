export interface SidenavItem {
label: string;
icon: string;
route?: string; // router navigation
action?: () => void; // custom action
children?: SidenavItem[]; // submenu
roles?: string[];
/** Settings > Muonekano key: hidden when the user's roles hide it. */
screen?: string;
}
