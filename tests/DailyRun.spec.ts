import { expect, test } from '@playwright/test';
import { DiscoverPage } from '../Page/DiscoverPage';
import { EventPage } from '../Page/EventPage';
import { InteractionPage } from '../Page/InteractionPage';
import { LoginPage } from '../Page/LoginPage';
import { PostPage } from '../Page/PostPage';
import { PublicProfilePage } from '../Page/PublicProfilePage';
import { interactionData } from '../utils/InteractionData';
import { postRoles } from '../utils/PostData';
import { PP_002_ROLES } from '../utils/PublicProfileData';
import {
  expectPageAccessDenied,
  expectHomePage,
  loginData,
  otherRolePageEnvNames,
  protectedPageEnvNames,
  publicProfileEnvNames,
  requiredHomeUrl,
} from '../utils/LoginData';

test.describe('LGMF — Martian fan can log in', () => {
  test('LGMF', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(
      loginData.martianFan.username,
      loginData.martianFan.password,
    );

    await expectHomePage(page, 'MARTIAN_FAN_HOME_URL');
  });
});

test.describe('LGMV — Vendor can log in', () => {
  test('LGMV', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(
      loginData.vendor.username,
      loginData.vendor.password,
    );

    await expectHomePage(page, 'VENDOR_HOME_URL');
  });
});

test('PP-001: Open Fan, Vendor and Industry public profiles', async ({ page }) => {
  for (const envName of publicProfileEnvNames) {
    const publicProfileUrl = requiredHomeUrl(envName).toString();
    const response = await page.goto(publicProfileUrl);

    expect(response, `${envName} did not return a response`).not.toBeNull();
    expect(
      response?.ok(),
      `${envName} returned HTTP ${response?.status()} for ${publicProfileUrl}`,
    ).toBe(true);
  }
});

for (const role of PP_002_ROLES) {
  test(`PP-002: Check ${role.name} role, gallery albums and venue favorites`, async ({ page }) => {
    test.setTimeout(90_000);

    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(role.login.username, role.login.password);
    await expectHomePage(page, role.homeUrlEnvName);

    const publicProfilePage = new PublicProfilePage(page);
    await publicProfilePage.openPublicProfileFromAccountMenu(role.privateProfilePath);
    await publicProfilePage.expectPublicProfile(role.handle);
    await publicProfilePage.openFavoritePlaces(role.handle);
    await publicProfilePage.openGallery(role.handle);
  });
}

for (const role of postRoles) {
  test(`Create Tagged post as ${role.name}`, async ({ page }) => {
    test.setTimeout(120_000);

    const loginPage = new LoginPage(page);
    await loginPage.open();
    const login = role.name === 'Martian Fan'
      ? loginData.martianFan
      : role.name === 'Industry Worker'
        ? loginData.industryWorker
        : loginData.vendor;
    await loginPage.login(login.username, login.password);
    await expectHomePage(page, role.homeUrlEnvName);

    const roleKey = role.name === 'Martian Fan'
      ? 'martianFan'
      : role.name === 'Industry Worker'
        ? 'industryWorker'
        : 'vendor';
    const postPage = new PostPage(page, role.profilePath, roleKey);
    await postPage.createTaggedImagePost();
    await postPage.expectTaggedImagePost();
  });
}

for (const role of postRoles) {
  test(`Create separate image and video posts as ${role.name}`, async ({ page }) => {
    test.setTimeout(90_000);

    const loginPage = new LoginPage(page);
    await loginPage.open();
    const login = role.name === 'Martian Fan'
      ? loginData.martianFan
      : role.name === 'Industry Worker'
        ? loginData.industryWorker
        : loginData.vendor;
    await loginPage.login(login.username, login.password);
    await expectHomePage(page, role.homeUrlEnvName);

    const roleKey = role.name === 'Martian Fan'
      ? 'martianFan'
      : role.name === 'Industry Worker'
        ? 'industryWorker'
        : 'vendor';
    const postPage = new PostPage(page, role.profilePath, roleKey);

    await postPage.createImagePost();
    await postPage.expectPostPublished();
    await postPage.expectPostContainsOnlyImage();

    await postPage.createVideoPost();
    await postPage.expectPostPublished();
    await postPage.expectPostContainsOnlyVideo();
  });
}

test.describe('Unauthenticated protected pages', () => {
  test('Protected pages are inaccessible without authentication', async ({ page }) => {
    for (const envName of protectedPageEnvNames) {
      await expectPageAccessDenied(page, requiredHomeUrl(envName).toString());
    }
  });
});

test.describe('LGMIO — Industry worker can log in', () => {
  test('LGMIO', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(
      loginData.industryWorker.username,
      loginData.industryWorker.password,
    );

    await expectHomePage(page, 'INDUSTRY_WORKER_HOME_URL');
  });
});

test('Create/view an Event', async ({ page }) => {
  test.setTimeout(120_000);

  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login(
    loginData.industryWorker.username,
    loginData.industryWorker.password,
  );
  await expectHomePage(page, 'INDUSTRY_WORKER_HOME_URL');

  const eventPage = new EventPage(page);
  await eventPage.openEvents();
  await eventPage.createEvent();
  await eventPage.completeBasics();
  await eventPage.selectAudience();
  await eventPage.continueToPreview();
  await eventPage.publishEvent();
});

test('Create/view an Event for different Locations; test RSVP', async ({ browser, page }) => {
  test.setTimeout(240_000);

  const eventTitle = `Daily Run Fan Event ${Date.now()}`;
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login(
    loginData.industryWorker.username,
    loginData.industryWorker.password,
  );
  await expectHomePage(page, 'INDUSTRY_WORKER_HOME_URL');

  const eventPage = new EventPage(page);
  await eventPage.openEvents();
  await eventPage.createEvent();
  await eventPage.completeBasics(eventTitle);
  await eventPage.selectFanAudience();
  await eventPage.continueToPreview();
  await eventPage.publishEvent(eventTitle);

  const fanContext = await browser.newContext();
  const vendorContext = await browser.newContext();

  try {
    const fanPage = await fanContext.newPage();
    const fanLoginPage = new LoginPage(fanPage);
    await fanLoginPage.open();
    await fanLoginPage.login(
      loginData.martianFan.username,
      loginData.martianFan.password,
    );
    await expectHomePage(fanPage, 'MARTIAN_FAN_HOME_URL');
    const fanDiscoverPage = new DiscoverPage(fanPage);
    await fanDiscoverPage.openEventsTab();
    await fanDiscoverPage.expectEventVisible(eventTitle);

    const vendorPage = await vendorContext.newPage();
    const vendorLoginPage = new LoginPage(vendorPage);
    await vendorLoginPage.open();
    await vendorLoginPage.login(
      loginData.vendor.username,
      loginData.vendor.password,
    );
    await expectHomePage(vendorPage, 'VENDOR_HOME_URL');
    const vendorDiscoverPage = new DiscoverPage(vendorPage);
    await vendorDiscoverPage.openEventsTab();
    await vendorDiscoverPage.expectEventNotVisible(eventTitle);
  } finally {
    await fanContext.close();
    await vendorContext.close();
  }
});

test('Check role permissions and direct API access', async ({ page }) => {
  test.setTimeout(120_000);

  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login(
    loginData.industryWorker.username,
    loginData.industryWorker.password,
  );

  await expectHomePage(page, 'INDUSTRY_WORKER_HOME_URL');

  for (const envName of otherRolePageEnvNames) {
    await expectPageAccessDenied(page, requiredHomeUrl(envName).toString());
  }
});

test('Open Discover both board and map view; search by name and category', async ({ page }) => {
  const discoverPage = new DiscoverPage(page);
  await discoverPage.open();

  await discoverPage.searchByCategory(
    interactionData.discover.venueCategory,
    interactionData.discover.stationName,
  );
  await discoverPage.expectResultVisible(interactionData.discover.stationName);

  await discoverPage.switchToMapView();
});

test('Follow, like, comment, tag and verify notifications', async ({ browser, page }) => {
  test.setTimeout(60_000);
  const industryWorker3Context = await browser.newContext();
  const industryWorker3Page = await industryWorker3Context.newPage();
  const industryWorkerInteraction = new InteractionPage(page);
  const industryWorker3Interaction = new InteractionPage(industryWorker3Page);

  try {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(
      loginData.industryWorker.username,
      loginData.industryWorker.password,
    );
    await expectHomePage(page, 'INDUSTRY_WORKER_HOME_URL');

    await industryWorkerInteraction.openProfileFromDiscover();
    await industryWorkerInteraction.followProfile();
    await industryWorkerInteraction.likeFirstPost();

    const comment = await industryWorkerInteraction.commentOnFirstPost();

    const industryWorker3Login = new LoginPage(industryWorker3Page);
    await industryWorker3Login.open();
    await industryWorker3Login.login(
      loginData.industryWorker3.username,
      loginData.industryWorker3.password,
    );

    await industryWorker3Interaction.expectEngagementNotifications(comment);

    await industryWorkerInteraction.resetFollowAndLike();
  } finally {
    await industryWorker3Context.close();
  }
});

test('Send and receive a message', async ({ browser, page }) => {
  test.setTimeout(60_000);
  const industryWorker3Context = await browser.newContext();
  const industryWorker3Page = await industryWorker3Context.newPage();
  const industryWorkerInteraction = new InteractionPage(page);
  const industryWorker3Interaction = new InteractionPage(industryWorker3Page);

  try {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(
      loginData.industryWorker.username,
      loginData.industryWorker.password,
    );
    await expectHomePage(page, 'INDUSTRY_WORKER_HOME_URL');

    await industryWorkerInteraction.openProfileFromDiscover();

    const firstMessage = await industryWorkerInteraction.sendMessageFromProfile();

    const industryWorker3Login = new LoginPage(industryWorker3Page);
    await industryWorker3Login.open();
    await industryWorker3Login.login(
      loginData.industryWorker3.username,
      loginData.industryWorker3.password,
    );

    await industryWorker3Interaction.openFirstNewMessageAlert(firstMessage);

    await industryWorker3Interaction.replyToConversation();
  } finally {
    await industryWorker3Context.close().catch(() => undefined);
  }
});
