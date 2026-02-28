<?php

if (!defined('ABSPATH')) {
    exit;
}

function garhbeta_enqueue_assets() {
    $theme_uri = get_template_directory_uri();
    $theme_path = get_template_directory();

    $css_rel = 'assets/index-CEH3HRe8.css';
    $js_rel = 'assets/index-D_IRH8Pp.js';

    $css_path = $theme_path . '/' . $css_rel;
    if (file_exists($css_path)) {
        wp_enqueue_style('garhbeta-app-style', $theme_uri . '/' . $css_rel, array(), filemtime($css_path));
    }

    $js_path = $theme_path . '/' . $js_rel;
    if (file_exists($js_path)) {
        wp_enqueue_script('garhbeta-app', $theme_uri . '/' . $js_rel, array(), filemtime($js_path), true);
    }
}
add_action('wp_enqueue_scripts', 'garhbeta_enqueue_assets');

function garhbeta_module_script($tag, $handle, $src) {
    if ('garhbeta-app' !== $handle) {
        return $tag;
    }

    return '<script type="module" src="' . esc_url($src) . '"></script>';
}
add_filter('script_loader_tag', 'garhbeta_module_script', 10, 3);

function garhbeta_spa_query_vars($vars) {
    $vars[] = 'garhbeta_spa';
    return $vars;
}
add_filter('query_vars', 'garhbeta_spa_query_vars');

function garhbeta_spa_rewrites() {
    add_rewrite_rule('^(bookings|bustimetable|traintimetable|admin|food|foodadmin)/?$', 'index.php?garhbeta_spa=1', 'top');
}
add_action('init', 'garhbeta_spa_rewrites');

function garhbeta_spa_template($template) {
    if (get_query_var('garhbeta_spa')) {
        return get_theme_file_path('index.php');
    }
    return $template;
}
add_filter('template_include', 'garhbeta_spa_template');

function garhbeta_flush_rewrites() {
    garhbeta_spa_rewrites();
    flush_rewrite_rules();
}
add_action('after_switch_theme', 'garhbeta_flush_rewrites');