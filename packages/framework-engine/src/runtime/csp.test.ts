import { describe, expect, it } from 'vite-plus/test';

import {
  defaultPolicy,
  serializePolicy,
  withAdded,
  withFrameworkStyle,
} from './csp';

describe('defaultPolicy', () => {
  it('allows a server’s answer its own scripts by the nonce, and what they load, and no plugin or <base>', () => {
    expect(
      serializePolicy(
        defaultPolicy({ by: 'nonce', nonce: 'n0', dev: false, mode: 'server' }),
      ),
    ).toBe(
      "script-src 'nonce-n0' 'strict-dynamic'; object-src 'none'; base-uri 'none'",
    );
  });

  it('lets vite dev evaluate code', () => {
    expect(
      serializePolicy(
        defaultPolicy({ by: 'nonce', nonce: 'n0', dev: true, mode: 'server' }),
      ),
    ).toBe(
      "script-src 'nonce-n0' 'strict-dynamic' 'unsafe-eval'; object-src 'none'; base-uri 'none'",
    );
  });

  it('allows under vite dev, for static mode, the scripts its file will', () => {
    expect(
      defaultPolicy({ by: 'nonce', nonce: 'n0', dev: true, mode: 'static' })[
        'script-src'
      ],
    ).toStrictEqual(["'nonce-n0'", "'self'", "'unsafe-eval'"]);
  });

  it('allows a file’s module scripts from where they come, its inline ones left to the build’s hashes', () => {
    expect(serializePolicy(defaultPolicy({ by: 'hash' }))).toBe(
      "script-src 'self'; object-src 'none'; base-uri 'none'",
    );
  });

  it('leaves styles alone, so a component’s style attribute applies', () => {
    expect(defaultPolicy({ by: 'hash' })).not.toHaveProperty('style-src');
  });
});

describe('withAdded', () => {
  it('lays what the application adds over each directive, each source once', () => {
    expect(
      withAdded(defaultPolicy({ by: 'hash' }), {
        'script-src': ["'self'", "'sha256-abc'"],
        'img-src': ["'self'", 'https://images.example'],
      }),
    ).toStrictEqual({
      'script-src': ["'self'", "'sha256-abc'"],
      'object-src': ["'none'"],
      'base-uri': ["'none'"],
      'img-src': ["'self'", 'https://images.example'],
    });
  });

  it("drops 'none' where the application allows a source", () => {
    expect(
      withAdded(defaultPolicy({ by: 'hash' }), {
        'object-src': ['https://plugins.example'],
      })['object-src'],
    ).toStrictEqual(['https://plugins.example']);
  });
});

describe('withFrameworkStyle', () => {
  const signed = { nonce: 'n0', dev: false };

  it('signs the framework’s <style> where the application restricts style elements', () => {
    expect(
      withFrameworkStyle({ 'style-src': ["'self'"] }, signed)['style-src'],
    ).toStrictEqual(["'self'", "'nonce-n0'"]);
    expect(
      withFrameworkStyle(
        { 'style-src': ["'self'"], 'style-src-elem': ["'self'"] },
        signed,
      ),
    ).toStrictEqual({
      'style-src': ["'self'"],
      'style-src-elem': ["'self'", "'nonce-n0'"],
    });
  });

  it('makes style-src from default-src, which would decide it', () => {
    expect(
      withFrameworkStyle({ 'default-src': ["'self'"] }, signed),
    ).toStrictEqual({
      'default-src': ["'self'"],
      'style-src': ["'self'", "'nonce-n0'"],
    });
  });

  it('lets vite dev’s unsigned <style> elements in instead', () => {
    expect(
      withFrameworkStyle(
        { 'style-src': ["'self'"] },
        { nonce: 'n0', dev: true },
      )['style-src'],
    ).toStrictEqual(["'self'", "'unsafe-inline'"]);
  });

  it('adds nothing where styles are not restricted', () => {
    const policy = defaultPolicy({
      by: 'nonce',
      nonce: 'n0',
      dev: false,
      mode: 'server',
    });
    expect(withFrameworkStyle(policy, signed)).toBe(policy);
  });
});
