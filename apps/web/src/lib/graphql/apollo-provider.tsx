"use client";

import * as React from "react";
import {
  ApolloClient,
  HttpLink,
  InMemoryCache,
} from "@apollo/client";
import { ApolloProvider as Provider } from "@apollo/client/react";

function makeClient() {
  return new ApolloClient({
    cache: new InMemoryCache(),
    link: new HttpLink({
      uri:
        process.env.NEXT_PUBLIC_GRAPHQL_URL ??
        "http://localhost:3001/graphql",
    }),
  });
}

export function ApolloProvider({ children }: { children: React.ReactNode }) {
  const [client] = React.useState(makeClient);
  return (
    <Provider client={client}>{children}</Provider>
  );
}
