# SPECIFICATION

I would like trying hard to follow these specifications, but sometimes I may forget.

1. typescript import should be grouped by `Types, Third Party Libs, Monorepo Pacakges, Normal Packages, Styles` and split with an empty line. For example:

```typescript
import type { RequestAuthLogin } from "@web/service/dtos/auth";
import type { ResponseUser } from "@web/service/dtos/user";

import { useState } from "react";
import { useNavigate } from "react-router";

import service from "@web/service";

import styles from "./index.module.css";
```

2. CSS property orders.

The order should be `Self Flex, Display, Content Box, Others`. 

```css
button {
        /** flex: 1 0 auto; */

        display: flex;
        flex-direction: row;
        gap: var(--gap);
        align-items: center;

        padding: var(--gap) 20px;
        border: none;
        border-radius: var(--round-sm);

        color: var(--color-fg);
        background-color: var(--color-widget-bg);
        cursor: pointer;

        text-decoration: none;
    }```

