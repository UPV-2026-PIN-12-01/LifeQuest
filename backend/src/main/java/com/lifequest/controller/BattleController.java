package com.lifequest.controller;

import com.lifequest.model.dto.BattleRewardDto;
import com.lifequest.model.dto.BattleStatusDto;
import com.lifequest.model.dto.BattleInvitationDto;
import com.lifequest.model.dto.BattleJoinRequestDto;
import com.lifequest.model.dto.BattleLimitStatusDto;
import com.lifequest.model.dto.BattleCommandRequest;
import com.lifequest.model.entity.battleSystem.CommandType;
import com.lifequest.service.battleService.BattleLimitService;
import com.lifequest.service.UserService;
import com.lifequest.service.battleService.BattleManagerService;

import org.apache.commons.lang3.NotImplementedException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/api/battle")
public class BattleController {

    private final BattleManagerService battleManagerService;
    private final BattleLimitService battleLimitService;
    private final UserService userService;

    public BattleController(
            BattleManagerService battleManagerService,
            BattleLimitService battleLimitService,
            UserService userService) {
        this.battleManagerService = battleManagerService;
        this.battleLimitService = battleLimitService;
        this.userService = userService;
    }

    @GetMapping("/active")
    public ResponseEntity<List<BattleStatusDto>> getActiveBattles(@AuthenticationPrincipal Jwt jwt) {
        if (jwt == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        Long userId = userService.getIdByAuthSubject(jwt.getSubject());
        return ResponseEntity.ok(battleManagerService.findActiveBattlesForPlayer(userId));
    }

    @GetMapping("/limits")
    public ResponseEntity<BattleLimitStatusDto> getBattleLimits(@AuthenticationPrincipal Jwt jwt) {
        if (jwt == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        Long userId = userService.getIdByAuthSubject(jwt.getSubject());
        return ResponseEntity.ok(battleLimitService.getStatus(userId));
    }

    @DeleteMapping("delete/{battleId}")
    public ResponseEntity<Void> deleteBattle(
            @PathVariable int battleId,
            @AuthenticationPrincipal Jwt jwt) {
        if (jwt == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        Long userId = userService.getIdByAuthSubject(jwt.getSubject());
        return battleManagerService.removeBattleForUser(battleId, userId)
                ? ResponseEntity.noContent().build()
                : ResponseEntity.notFound().build();
    }

    @GetMapping("/{battleId}")
    public ResponseEntity<BattleStatusDto> getBattleStatus(
            @PathVariable int battleId,
            @AuthenticationPrincipal Jwt jwt) {
        if (jwt == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        Long userId = userService.getIdByAuthSubject(jwt.getSubject());
        if (!battleManagerService.isBattleParticipant(battleId, userId)) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(battleManagerService.getBattleStatus(battleId));
    }

    @PostMapping("/create/{type}/{monsterId}")
    public ResponseEntity<BattleStatusDto> createBattle(@AuthenticationPrincipal Jwt jwt,
                                                        @PathVariable String type,
                                                        @PathVariable Long monsterId
    ){
        if (jwt == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        Long userId = userService.getIdByAuthSubject(jwt.getSubject());
        BattleStatusDto status = battleManagerService.createNewBattle(userId, type, monsterId);
        return ResponseEntity.ok(status);
    }



    @PostMapping("/send/command/{command}/{targetId}/{battleId}")
    public ResponseEntity<BattleStatusDto> sendCommand(
            @PathVariable String command,
            @PathVariable int battleId,
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long targetId,
            @RequestBody(required = false) BattleCommandRequest request
    ) {
        if (jwt == null) {   
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        var battle = battleManagerService.findBattleById(battleId);
        if (battle == null) {
            return ResponseEntity.notFound().build();
        }

        CommandType commandType;
        try {
            commandType = CommandType.valueOf(command.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(
                    new BattleStatusDto(
                            battleId,
                            battle.getTurn(),
                            "BAD",
                            battle.isFinished(),
                            null,
                            List.of(),
                            List.of(),
                            List.of("Comando no válido: " + command),
                            battle.getXpReward(),
                            battle.getGoldReward(),
                            battle.getCreatorId(),
                            battle.getFirstTurnDeadline()
                    )
            );
        }

        Long userId = userService.getIdByAuthSubject(jwt.getSubject());
        BattleStatusDto status = battleManagerService.insertBattleCommand(
                battle,
                battleManagerService.createCommand(battle, commandType, userId, targetId,
                        request == null ? null : request.potionId()),
                userId
        );
        return ResponseEntity.ok(status);
    }

    @PostMapping("/request/{battleId}/{side}")
    public ResponseEntity<BattleJoinRequestDto> battleRequest(
            @PathVariable int battleId,
            @PathVariable String side,
            @AuthenticationPrincipal Jwt jwt
    ){
        if (jwt == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        if (!"A".equalsIgnoreCase(side) && !"B".equalsIgnoreCase(side)) {
            return ResponseEntity.badRequest().build();
        }
        if (battleManagerService.findBattleById(battleId) == null) {
            return ResponseEntity.notFound().build();
        }
        Long userId = userService.getIdByAuthSubject(jwt.getSubject());
        return ResponseEntity.accepted().body(
                battleManagerService.requestBattleJoin(battleId, userId, "A".equalsIgnoreCase(side)));
    }

    @GetMapping("/requests/{battleId}")
    public ResponseEntity<List<BattleJoinRequestDto>> getJoinRequests(
            @PathVariable int battleId,
            @AuthenticationPrincipal Jwt jwt) {
        if (jwt == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        var battle = battleManagerService.findBattleById(battleId);
        if (battle == null) {
            return ResponseEntity.notFound().build();
        }
        Long userId = userService.getIdByAuthSubject(jwt.getSubject());
        if (!userId.equals(battle.getCreatorId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        return ResponseEntity.ok(battleManagerService.getBattleJoinRequests(battleId, userId));
    }

    @GetMapping("/invitations")
    public ResponseEntity<List<BattleInvitationDto>> getBattleInvitations(@AuthenticationPrincipal Jwt jwt) {
        if (jwt == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        Long userId = userService.getIdByAuthSubject(jwt.getSubject());
        return ResponseEntity.ok(battleManagerService.getBattleInvitations(userId));
    }

    @PostMapping("/invitations/{friendId}")
    public ResponseEntity<BattleInvitationDto> createBattleInvitation(
            @PathVariable Long friendId,
            @AuthenticationPrincipal Jwt jwt) {
        if (jwt == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        Long userId = userService.getIdByAuthSubject(jwt.getSubject());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(battleManagerService.createBattleInvitation(userId, friendId));
    }

    @PostMapping("/invitations/{invitationId}/accept")
    public ResponseEntity<BattleStatusDto> acceptBattleInvitation(
            @PathVariable long invitationId,
            @AuthenticationPrincipal Jwt jwt) {
        if (jwt == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        Long userId = userService.getIdByAuthSubject(jwt.getSubject());
        return ResponseEntity.ok(battleManagerService.acceptBattleInvitation(invitationId, userId));
    }

    @DeleteMapping("/invitations/{invitationId}")
    public ResponseEntity<Void> declineBattleInvitation(
            @PathVariable long invitationId,
            @AuthenticationPrincipal Jwt jwt) {
        if (jwt == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        Long userId = userService.getIdByAuthSubject(jwt.getSubject());
        return battleManagerService.declineBattleInvitation(invitationId, userId)
                ? ResponseEntity.noContent().build()
                : ResponseEntity.notFound().build();
    }

    @PostMapping("/join/{battleId}/{memberId}/{side}")
    public ResponseEntity<BattleStatusDto> joinBattle(
            @PathVariable int battleId,
            @PathVariable String side,
            @PathVariable Long memberId,
            @AuthenticationPrincipal Jwt jwt
    ) {
        if (jwt == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        var battle = battleManagerService.findBattleById(battleId);
        if (battle == null) {
            return ResponseEntity.notFound().build();
        }

        if (!"A".equalsIgnoreCase(side) && !"B".equalsIgnoreCase(side)) {
            return ResponseEntity.badRequest().build();
        }

        boolean isTeamA = "A".equalsIgnoreCase(side);
        Long userId = userService.getIdByAuthSubject(jwt.getSubject());
        if (!userId.equals(battle.getCreatorId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        BattleStatusDto status = battleManagerService.joinBattle(userId, battle, memberId, isTeamA);
        return ResponseEntity.ok(status);
    }

    @PostMapping("/claim/{battleId}")
    public ResponseEntity<BattleRewardDto> claimReward(@PathVariable int battleId, @AuthenticationPrincipal Jwt jwt) {
        if (jwt == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        var battle = battleManagerService.findBattleById(battleId);
        if (battle == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(battleManagerService.claimReward(battleId, userService.getIdByAuthSubject(jwt.getSubject())));
    }
}