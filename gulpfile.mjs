import gulp from 'gulp';

import autoprefixer from 'gulp-autoprefixer';
import cleanCSS from 'gulp-clean-css';
import rename from 'gulp-rename';
import gulpSass from 'gulp-sass';
import * as dartSass from 'sass';
import gulpUglifyEs from 'gulp-uglify-es';
import zip from 'gulp-zip';

const sass     = gulpSass( dartSass );
const uglifyEs = gulpUglifyEs.default;

// Directories
var dir_assets = 'modules/*/assets/';

/**
 * TASK: styles
 */
function styles() {
    const rename_style = (path) => {
        path.dirname   = path.dirname.replace( '\/scss', '\/css' );
        path.extname   = '.min.css';
    };

    return gulp.src( dir_assets + 'scss/*.scss' )
        .pipe( sass().on( 'error', sass.logError ) )
        .pipe( autoprefixer() )
        .pipe( rename( rename_style ) )
        .pipe( gulp.dest( 'modules' ) );
}

gulp.task( 'styles', styles );

/**
 * TASK: scripts
 */
const build_scripts = ['build/*.js', '!build/*.min.js'];

function scripts() {
    return gulp.src( build_scripts )
        .pipe( rename( path => path.extname = '.min.js' ) )
        .pipe( uglifyEs() )
        .pipe( gulp.dest( 'build' ) );
}

gulp.task( 'scripts', scripts );

/**
 * TASK: watch
 *
 * Keep watching for changes in directories to automate tasks
 */

function watch() {
    gulp.watch( dir_assets + 'scss/*.scss', gulp.series( 'styles' ) );
    gulp.watch( build_scripts, gulp.series( 'scripts' ) );
}

gulp.task( 'watch', watch );

/**
 * TASK: default
 *
 * Run tasks and generate a ZIP to be published
 */
var trunk_files = [
    './modules/**/*',
    '!./modules/*/assets/scss{,/**}',
    './build/**/*',
    './index.php',
    './LICENSE.txt',
    './readme.txt',
    './blocks-for-products.php'
];

function build() {
    return gulp.src( trunk_files, { base: './', encoding: false } )
        .pipe( zip( 'trunk.zip' ) )
        .pipe( gulp.dest( '.' ) );
}

gulp.task( 'default', gulp.series( styles, scripts, build ) );
