/* Run with Node + Playwright from the Hub checkout. Use a Chromium build with H.264 playback. */
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const url = pathToFileURL(path.resolve(__dirname, '../tutorials.html')).href;
const zoneOnly = process.argv.includes('--zone-only');
const slugs = ['roofs-cables', 'walkthrough', 'overview', 'cable-edit', 'tray', 'fire'];
const route = slug => '#learn/' + (slug === 'office' ? 'jobs' : 'zone-sketch') + '/video/' + slug;

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  try {
    for (const width of [320, 390, 1360]) {
      const page = await browser.newPage({viewport: {width, height: 844}, hasTouch: width < 700, reducedMotion: 'reduce'});
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.setDefaultTimeout(9000);
      const fits = async () => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), page.url() + ' fits ' + width);
      const tap = item => width < 700 ? item.tap() : item.click();
      await page.goto(url);
      assert.equal(await page.locator('.film-card:visible').count(), 1);
      assert.equal(await page.locator('video').count(), 0);
      await tap(page.locator('[data-action="more-films"]'));
      assert.equal(await page.locator('.film-card:visible').count(), slugs.length);
      await fits();
      await page.locator('#guided-search').fill('video evacuation');
      assert.equal(await page.locator('.film-card:visible').getAttribute('href'), route('fire'));
      await tap(page.locator('.film-card:visible'));
      await page.waitForURL(url + route('fire'));
      await tap(page.locator('.guided-player-top a').first());
      await page.locator('#guided-catalog').waitFor();
      await tap(page.locator('[data-learn-app="jobs"]'));
      await page.locator('.film-picker a[href="' + route('office') + '"]').waitFor();
      await fits();
      for (const slug of zoneOnly ? slugs : [...slugs, 'office']) {
        await page.goto(url + route(slug));
        const video = page.locator('video');
        await video.waitFor();
        await fits();
        assert(await video.evaluate(v => v.paused && !v.autoplay && v.controls && v.playsInline && v.preload === 'none' && new URL(v.src).pathname.endsWith('.mp4')));
        await video.evaluate(v => {const poster = new Image(); poster.src = v.poster; return poster.decode();});
        const step = {office: 40, walkthrough: 126}[slug];
        if (slug === 'office') {
          assert.match(await page.locator('#film-description').innerText(), /Tap the Jobs logo/);
          assert.match(await page.locator('.guided-task-heading').innerText(), /1:20/);
        }
        if (step) {
          await tap(page.locator('.film-chapters summary'));
          await fits();
          await tap(page.locator('.film-chapters button').filter({hasText: slug === 'office' ? 'Tap the Jobs logo to go back' : 'First-person evacuation'}));
        } else {
          await video.evaluate(v => {v.muted = true; return v.play();});
        }
        await page.waitForFunction(time => {
          const v = document.querySelector('video');
          return !v.paused && v.currentTime > time && v.currentTime < time + 4 && v.videoHeight > 0;
        }, step || 0);
        assert(await video.evaluate(v => Math.abs(v.clientWidth / v.clientHeight - v.videoWidth / v.videoHeight) < .02));
        if (slug === 'office') {
          assert.equal(await video.evaluate(v => Math.round(v.duration)), 80);
          for (const [second, label] of [[60, 'Import on the phone'], [72, 'Tap the logo to return to Saved jobs']]) {
            await tap(page.locator('.film-chapters summary'));
            await tap(page.locator('.film-chapters button').filter({hasText: label}));
            await page.waitForFunction(t => {
              const v = document.querySelector('video');
              return !v.paused && !v.seeking && v.currentTime >= t && v.currentTime < t + 4;
            }, second);
          }
        }
        await video.evaluate(v => {window.previousVideo = v;});
        await tap(page.locator('.film-stage .guided-reference-link'));
        await page.waitForFunction(() => window.previousVideo.paused && document.querySelector('#guided-tutorials').hidden);
      }
      await page.goto(url + '#learn/jobs/video/unknown');
      await page.locator('#guided-catalog').waitFor();
      await tap(page.locator('[data-learn-app="findr"]'));
      await page.locator('#guided-tutorials[data-app="findr"] #guided-catalog').waitFor();
      assert.equal(await page.locator('.film-picker:visible').count(), 0);
      assert.equal(await page.evaluate(() => localStorage.getItem('hub-tutorial-progress-v1')), null);
      assert.deepEqual(errors, []);
      await page.close();
      console.log('PASS', width, 'catalogue, search, playback, native aspect ratios, chapters, navigation and progress isolation');
    }
    const plain = await browser.newPage({javaScriptEnabled: false});
    await plain.goto(url + route('office'));
    for (const slug of [...slugs, 'office']) {
      const entry = plain.locator('[id="' + route(slug).slice(1) + '"]');
      assert(await entry.isVisible());
      assert.equal(new URL(await entry.getAttribute('href'), url).pathname, new URL('assets/tutorials/films/' + slug + '.mp4', url).pathname);
    }
    console.log('PASS direct MP4 links without JavaScript');
  } finally { await browser.close(); }
})().catch(error => {console.error(error); process.exitCode = 1;});
