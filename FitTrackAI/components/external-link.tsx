import { openBrowserAsync, WebBrowserPresentationStyle } from 'expo-web-browser';
import { Pressable } from 'react-native';
import { type ReactNode } from 'react';

type Props = {
  href: string;
  children: ReactNode;
  [key: string]: any;
};

export function ExternalLink({ href, children, ...rest }: Props) {
  return (
    <Pressable
      {...rest}
      onPress={async () => {
        if (process.env.EXPO_OS !== 'web') {
          // Open the link in an in-app browser on native.
          await openBrowserAsync(href, {
            presentationStyle: WebBrowserPresentationStyle.AUTOMATIC,
          });
        } else {
          // On web, open in a new window
          window.open(href, '_blank');
        }
      }}
    >
      {children}
    </Pressable>
  );
}
