import { gql } from "@apollo/client";

export const GET_CURRENT_USER = gql`
  query CurrentUser {
    user {
      id
      email
      platformRole
    }
  }
`;

export const GET_ADMIN_REVENUE_OVERVIEW = gql`
  query AdminRevenueOverview {
    adminRevenueOverview {
      activeAccounts
      trialAccounts
      pastDueAccounts
      monthlyRevenue {
        month
        total
        chargeCount
      }
    }
  }
`;

const WORKSPACE_SUMMARY_FIELDS = gql`
  fragment WorkspaceSummaryFields on AdminWorkspaceSummary {
    id
    name
    ownerId
    ownerEmail
    createdAt
    plan
    billingStatus
    memberCount
    connectionCount
    activeConnectionCount
  }
`;

export const GET_ADMIN_WORKSPACES = gql`
  query AdminWorkspaces($search: String, $limit: Int, $offset: Int) {
    adminWorkspaces(search: $search, limit: $limit, offset: $offset) {
      total
      rows {
        ...WorkspaceSummaryFields
      }
    }
  }
  ${WORKSPACE_SUMMARY_FIELDS}
`;

export const GET_ADMIN_WORKSPACE = gql`
  query AdminWorkspace($id: Int!) {
    adminWorkspace(id: $id) {
      workspace {
        ...WorkspaceSummaryFields
      }
      members {
        id
        userId
        email
        name
        role
        connectionName
        joinedAt
      }
      charges {
        id
        kind
        status
        periodStart
        periodEnd
        fixedAmount
        usageFee
        adSpend
        totalAmount
        currency
        description
        failureReason
        attempt
        chargedAt
        invoiceNumber
        dueAt
      }
      connections {
        id
        orgId
        orgName
        status
        apiVersion
        currency
        timeZone
        lastSyncedAt
        lastError
      }
      trials {
        id
        reason
        comment
        grantedByEmail
        startsAt
        expiresAt
        status
        endedAt
        createdAt
      }
    }
  }
  ${WORKSPACE_SUMMARY_FIELDS}
`;

export const GET_ADMIN_TRIAL_ORG_WARNING = gql`
  query AdminTrialOrgWarning($workspaceId: Int!) {
    adminTrialOrgWarning(workspaceId: $workspaceId) {
      workspaceId
      workspaceName
      orgId
      grantedAt
      status
    }
  }
`;

export const GET_ADMIN_TRIAL_END_PREVIEW = gql`
  query AdminTrialEndPreview($workspaceId: Int!) {
    adminTrialEndPreview(workspaceId: $workspaceId) {
      hasSubscription
      amount
    }
  }
`;

const TRIAL_FIELDS = gql`
  fragment TrialFields on AdminTrial {
    id
    reason
    comment
    grantedByEmail
    startsAt
    expiresAt
    status
    endedAt
    createdAt
  }
`;

export const GRANT_TRIAL = gql`
  mutation AdminGrantTrial($workspaceId: Int!, $days: Int!, $reason: AdminTrialReason!, $comment: String) {
    adminGrantTrial(workspaceId: $workspaceId, days: $days, reason: $reason, comment: $comment) {
      ...TrialFields
    }
  }
  ${TRIAL_FIELDS}
`;

export const EXTEND_TRIAL = gql`
  mutation AdminExtendTrial($workspaceId: Int!, $days: Int!) {
    adminExtendTrial(workspaceId: $workspaceId, days: $days) {
      ...TrialFields
    }
  }
  ${TRIAL_FIELDS}
`;

export const END_TRIAL = gql`
  mutation AdminEndTrial($workspaceId: Int!, $comment: String) {
    adminEndTrial(workspaceId: $workspaceId, comment: $comment) {
      status
      charged
    }
  }
`;

export const GET_ADMIN_TASKS = gql`
  query AdminTasks($state: String, $search: String, $limit: Int, $offset: Int) {
    adminTasks(state: $state, search: $search, limit: $limit, offset: $offset) {
      total
      rows {
        id
        workspaceId
        workspaceName
        kind
        state
        changeSource
        description
        done
        total
        error
        failureCount
        cancelRequested
        heartbeatAt
        createdAt
        startedAt
        finishedAt
      }
    }
  }
`;

export const GET_ADMIN_SYNC_STATES = gql`
  query AdminSyncStates {
    adminSyncStates {
      connectionId
      workspaceId
      workspaceName
      orgName
      connectionStatus
      dailySyncedThrough
      hourlySyncedThrough
      lastRunAt
      lastError
      lastKeywordCount
    }
  }
`;

export const GET_ADMIN_ACTIVITY = gql`
  query AdminActivity($workspaceId: Int, $limit: Int, $offset: Int) {
    adminActivity(workspaceId: $workspaceId, limit: $limit, offset: $offset) {
      total
      rows {
        id
        workspaceId
        workspaceName
        userEmail
        actor
        entityType
        action
        changeSource
        status
        okCount
        failedCount
        createdAt
      }
    }
  }
`;

export const GET_ADMIN_USERS = gql`
  query AdminUsers($search: String, $limit: Int, $offset: Int) {
    adminUsers(search: $search, limit: $limit, offset: $offset) {
      total
      rows {
        id
        email
        name
        platformRole
        isTester
        createdAt
        ownedWorkspaceCount
        memberWorkspaceCount
      }
    }
  }
`;

// Один пользователь по id — для экрана деталей.
export const GET_ADMIN_USER = gql`
  query AdminUser($id: Int!) {
    adminUser(id: $id) {
      id
      email
      name
      platformRole
      isTester
      createdAt
      ownedWorkspaceCount
      memberWorkspaceCount
    }
  }
`;

// Тестер: пейволл и биллинговые паузы не трогают воркспейсы, которыми он владеет.
export const SET_USER_TESTER = gql`
  mutation AdminSetUserTester($userId: Int!, $isTester: Boolean!) {
    adminSetUserTester(userId: $userId, isTester: $isTester) {
      id
      isTester
    }
  }
`;

// Роль платформы: STAFF — доступ в админку, SUPERADMIN — плюс право менять роли,
// null — обычный клиент. Менять может только суперадмин (проверка на бэке).
// Ответ несёт id и platformRole — Apollo сам обновит нормализованного AdminUser.
export const SET_USER_ROLE = gql`
  mutation AdminSetUserRole($userId: Int!, $role: PlatformRole) {
    adminSetUserRole(userId: $userId, role: $role) {
      id
      platformRole
    }
  }
`;

// Добавить существующего пользователя в команду воркспейса — сразу, без приглашения.
export const ADD_WORKSPACE_MEMBER = gql`
  mutation AdminAddWorkspaceMember($workspaceId: Int!, $userId: Int!, $role: WorkspaceRole!) {
    adminAddWorkspaceMember(workspaceId: $workspaceId, userId: $userId, role: $role) {
      id
    }
  }
`;

export const GET_ADMIN_BILLING_ACCOUNTS = gql`
  query AdminBillingAccounts($status: String, $limit: Int, $offset: Int) {
    adminBillingAccounts(status: $status, limit: $limit, offset: $offset) {
      total
      rows {
        id
        workspaceId
        workspaceName
        ownerEmail
        plan
        status
        pendingPlan
        paymentMethod
        legalName
        dodoStatus
        cardBrand
        cardLast4
        cardExpMonth
        cardExpYear
        currentPeriodEnd
        trialEndsAt
        cancelAtPeriodEnd
        lifetimeRevenue
        failedChargeCount
      }
    }
  }
`;

export const GET_ADMIN_RAMP_UPS = gql`
  query AdminRampUps($status: String, $limit: Int, $offset: Int) {
    adminRampUps(status: $status, limit: $limit, offset: $offset) {
      total
      rows {
        id
        workspaceId
        workspaceName
        appName
        adamId
        status
        goal
        targetCpi
        targetRoas
        dailyBudget
        countries
        campaignCount
        lastHarvestAt
        lastOptimizeAt
        stoppedAt
        createdAt
      }
    }
  }
`;

export const GET_ADMIN_ASA_CONNECTIONS = gql`
  query AdminAsaConnections($status: String, $search: String, $limit: Int, $offset: Int) {
    adminAsaConnections(status: $status, search: $search, limit: $limit, offset: $offset) {
      total
      rows {
        id
        workspaceId
        workspaceName
        ownerEmail
        orgId
        orgName
        status
        apiVersion
        currency
        timeZone
        lastSyncedAt
        lastError
        createdAt
      }
    }
  }
`;

export const GET_ADMIN_ASA_CONNECTION = gql`
  query AdminAsaConnection($id: String!) {
    adminAsaConnection(id: $id) {
      id
      workspaceId
      workspaceName
      ownerEmail
      orgId
      orgName
      adAccountId
      status
      apiVersion
      currency
      timeZone
      paymentModel
      roleNames
      basicDetectedAt
      lastSyncedAt
      lastError
      createdAt
      updatedAt
      dailySyncedThrough
      hourlySyncedThrough
      lastRunAt
      lastKeywordCount
      counts {
        apps
        rules
        rampUps
        tasks
        budgetOrders
        customReports
        activityEntries
      }
      apps {
        id
        adamId
        title
        store
        country
        icon
      }
      rampUps {
        id
        appName
        status
        goal
        dailyBudget
        countries
        createdAt
      }
      tasks {
        id
        kind
        state
        description
        done
        total
        createdAt
      }
    }
  }
`;

export const GET_ADMIN_TASK = gql`
  query AdminTask($id: String!) {
    adminTask(id: $id) {
      id
      workspaceId
      workspaceName
      connectionId
      orgName
      kind
      changeSource
      description
      state
      done
      total
      error
      cancelRequested
      actorEmail
      heartbeatAt
      createdAt
      startedAt
      finishedAt
    }
  }
`;

export const GET_ADMIN_APP = gql`
  query AdminApp($id: Int!) {
    adminApp(id: $id) {
      id
      store
      appId
      adamId
      title
      icon
      ownerEmail
      country
      language
      developer
      price
      score
      reviewsCount
      averageReviewsScore
      version
      size
      status
      availability
      deletionStatus
      createdAt
      updatedAt
      lastAccessedAt
      verifiedAt
      counts {
        keywords
        keywordsOrders
        ratingsOrders
        reviewsOrders
        directOrders
        asaLinks
      }
    }
  }
`;

export const GET_ADMIN_CONNECTION_KEYWORDS = gql`
  query AdminConnectionKeywords($id: String!) {
    adminConnectionKeywords(id: $id) {
      keyword
      matchType
      status
      bid
      country
      impressions
      taps
      installs
      spend
    }
  }
`;

/** Перевод по счёту пришёл: счёт оплачен, аккаунт снова в строю. */
export const MARK_INVOICE_PAID = gql`
  mutation AdminMarkInvoicePaid($chargeId: Int!, $paidAt: String) {
    adminMarkInvoicePaid(chargeId: $chargeId, paidAt: $paidAt) {
      id
      status
      chargedAt
      invoiceNumber
      dueAt
    }
  }
`;

export const GET_ADMIN_MCP_CONNECTIONS = gql`
  query AdminMcpConnections($search: String, $limit: Int, $offset: Int) {
    adminMcpConnections(search: $search, limit: $limit, offset: $offset) {
      total
      rows {
        id
        userId
        userEmail
        userName
        workspaceId
        workspaceName
        label
        scope
        clientName
        allWorkspaces
        lastUsedAt
        revokedAt
        createdAt
        requestCount
        changeCount
      }
    }
  }
`;

export const GET_ADMIN_KEYWORD_MARKET_TOP = gql`
  query AdminKeywordMarketTop($country: String!, $from: String!, $to: String!, $limit: Int, $minAdvertisers: Int) {
    adminKeywordMarketTop(country: $country, from: $from, to: $to, limit: $limit, minAdvertisers: $minAdvertisers) {
      country
      termsTotal
      terms {
        searchTerm
        date
        advertisers
        popularity
        topSlotKnownLow
        topSlotKnownHigh
        allSlotsKnownLow
        allSlotsKnownHigh
        inconsistent
      }
    }
  }
`;

export const GET_ADMIN_MCP_CONNECTION = gql`
  query AdminMcpConnection($id: String!, $limit: Int, $offset: Int) {
    adminMcpConnection(id: $id, limit: $limit, offset: $offset) {
      connection {
        id
        userId
        userEmail
        userName
        workspaceId
        workspaceName
        label
        scope
        clientName
        allWorkspaces
        lastUsedAt
        revokedAt
        createdAt
        requestCount
        changeCount
      }
      requestsTotal
      requests {
        id
        toolName
        args
        ok
        errorMessage
        durationMs
        workspaceId
        workspaceName
        createdAt
      }
      changesTotal
      changes {
        id
        workspaceId
        workspaceName
        userEmail
        actor
        entityType
        action
        changeSource
        status
        okCount
        failedCount
        createdAt
      }
    }
  }
`;

export const GET_ADMIN_KEYWORD_MARKET = gql`
  query AdminKeywordMarket($country: String!, $searchTerm: String!, $from: String!, $to: String!) {
    adminKeywordMarket(country: $country, searchTerm: $searchTerm, from: $from, to: $to) {
      country
      searchTerm
      connections
      days {
        date
        advertisers
        topSlotKnownLow
        topSlotKnownHigh
        allSlotsKnownLow
        allSlotsKnownHigh
        inconsistent
      }
    }
  }
`;
