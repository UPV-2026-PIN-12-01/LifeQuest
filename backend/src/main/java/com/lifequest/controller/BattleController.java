package com.lifequest.controller;

import org.hibernate.type.descriptor.jdbc.InstantAsTimestampJdbcType;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.lifequest.model.dto.BattleStatusDto;
import com.lifequest.model.entity.Reward;
import com.lifequest.model.entity.battleSystem.CommandType;
import com.lifequest.service.RewardService;
import com.lifequest.service.UserService;
import com.lifequest.service.battleService.*;

@RestController
@RequestMapping("/api/battle")
public class BattleController {
    private final BattleManagerService battleManagerService;
    private final RewardService rewardService;
    private final UserService userService;

    public BattleController(BattleManagerService battleManagerService, RewardService rewardService, UserService userService){
        this.battleManagerService = battleManagerService;
        this.rewardService = rewardService;
        this.userService = userService;
    }

    @PostMapping("/send/command/{command}/{battleId}")
    public BattleStatusDto battleResponse(@PathVariable String command, @PathVariable int battleId,@AuthenticationPrincipal Jwt jwt){
        BattleManagerService.instertBattleCommand(BattleManagerService.findBattleById(battleId),
                                                  BattleManagerService.createCommand(CommandType.valueOf(command)),
                                                  userService.getIdByAuthSubject(jwt.getSubject()));

        return new BattleStatusDto(0,0,null,"ComandoAñadido");
    }

    @PostMapping("/claim")
    public String claimReward(@RequestBody String entity) {
        //TODO: process POST request
        rewardService.claim(new Reward(), 100, 0, null);
        return entity;
    }
    
    @PostMapping("/enter/{battleId}/{memberId}/{isLeftSide}")
    public String postMethodName(@PathVariable int battleId, @PathVariable int memberId, @PathVariable boolean isLeftSide, @RequestBody String entity) {
        //TODO: process POST request
        BattleManagerService.joinBattle(BattleManagerService.findBattleById(battleId), memberId, isLeftSide);
        return entity;
    }
    
 
}
